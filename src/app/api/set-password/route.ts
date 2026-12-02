import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";
import { recordAuditEvent } from "@/lib/audit";
import { hashInviteToken } from "@/lib/invite-tokens";
import { setPasswordSchema } from "@/features/organization/account-schemas";

const GENERIC_INVALID_LINK = "This link is invalid or has expired.";

async function checkToken(
  token: string,
): Promise<{ valid: boolean; displayName?: string }> {
  const tokenHash = hashInviteToken(token);
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: { select: { status: true, displayName: true } } },
  });
  const valid =
    !!resetToken &&
    !resetToken.usedAt &&
    resetToken.expiresAt > new Date() &&
    resetToken.user.status === "ACTIVE";
  return valid
    ? { valid: true, displayName: resetToken.user.displayName }
    : { valid: false };
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.json({ valid: false });
  return NextResponse.json(await checkToken(token));
}

export async function POST(request: NextRequest) {
  const parsed = setPasswordSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const tokenHash = hashInviteToken(parsed.data.token);
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  // One generic error for every failure mode (not found, expired, already
  // used, or the account was disabled since the link was issued) — never
  // reveal which, to avoid leaking account/token state to an unauthenticated
  // caller.
  const valid =
    resetToken &&
    !resetToken.usedAt &&
    resetToken.expiresAt > new Date() &&
    resetToken.user.status === "ACTIVE";
  if (!valid) {
    return apiErrors.validation({ token: [GENERIC_INVALID_LINK] });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash, mustChangePassword: false },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    }),
  ]);

  await recordAuditEvent({
    actorId: resetToken.userId,
    action: "user.setPassword",
    entityType: "User",
    entityId: resetToken.userId,
  });

  return NextResponse.json({ ok: true });
}
