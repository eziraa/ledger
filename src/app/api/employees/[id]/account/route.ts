import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { generateInviteToken, INVITE_TOKEN_TTL_MS } from "@/lib/invite-tokens";
import { provisionAccountSchema } from "@/features/organization/account-schemas";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("employee.manage")) return apiErrors.forbidden();

  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { employeeId: id },
    select: {
      id: true,
      email: true,
      roles: true,
      status: true,
      mustChangePassword: true,
    },
  });
  return NextResponse.json({ account: user });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("employee.manage")) return apiErrors.forbidden();

  const { id: employeeId } = await params;
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });
  if (!employee) return apiErrors.notFound();

  const parsed = provisionAccountSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }
  const { roles } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { employeeId } });
  // The login email is the employee's work email. If some other,
  // unrelated account already claims that email, fail clearly rather than
  // silently taking it over.
  if (!existingUser) {
    const emailTaken = await prisma.user.findUnique({
      where: { email: employee.workEmail },
    });
    if (emailTaken) {
      return apiErrors.conflict(
        "A login account with this employee's work email already exists on a different employee record.",
      );
    }
  }

  if (parsed.data.mode === "password") {
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = existingUser
      ? await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            passwordHash,
            roles,
            status: "ACTIVE",
            mustChangePassword: true,
          },
        })
      : await prisma.user.create({
          data: {
            email: employee.workEmail,
            displayName: `${employee.firstName} ${employee.lastName}`,
            passwordHash,
            roles,
            status: "ACTIVE",
            mustChangePassword: true,
            employeeId,
          },
        });

    await recordAuditEvent({
      actorId: ctx.userId,
      action: existingUser
        ? "employee.account.passwordReset"
        : "employee.account.create",
      entityType: "User",
      entityId: user.id,
      metadata: { employeeId, roles },
    });

    return NextResponse.json({ mode: "password" as const, email: user.email });
  }

  // mode === "link": ensure a User row exists (a brand-new account gets an
  // unusable random placeholder password — nobody can log in with it, and
  // it's immediately overwritten the moment the link is used) then issue a
  // single-use, time-limited token.
  let user = existingUser;
  if (!user) {
    const placeholderHash = await bcrypt.hash(generateInviteToken().raw, 10);
    user = await prisma.user.create({
      data: {
        email: employee.workEmail,
        displayName: `${employee.firstName} ${employee.lastName}`,
        passwordHash: placeholderHash,
        roles,
        status: "ACTIVE",
        mustChangePassword: true,
        employeeId,
      },
    });
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { roles, status: "ACTIVE" },
    });
  }

  const { raw, hash } = generateInviteToken();
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hash,
      expiresAt: new Date(Date.now() + INVITE_TOKEN_TTL_MS),
    },
  });

  await recordAuditEvent({
    actorId: ctx.userId,
    action: existingUser
      ? "employee.account.inviteReset"
      : "employee.account.invite",
    entityType: "User",
    entityId: user.id,
    metadata: { employeeId, roles },
  });

  const origin = request.nextUrl.origin;
  return NextResponse.json({
    mode: "link" as const,
    email: user.email,
    link: `${origin}/set-password?token=${raw}`,
  });
}
