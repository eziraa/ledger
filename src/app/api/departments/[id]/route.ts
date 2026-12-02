import { NextRequest, NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { recordAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { departmentUpdateSchema } from "@/features/organization/schemas";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();
  if (!ctx.permissions.has("org.manage")) return apiErrors.forbidden();

  const { id } = await params;
  const parsed = departmentUpdateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return apiErrors.validation(
      parsed.error.flatten().fieldErrors as Record<string, string[]>,
    );
  }

  const before = await prisma.department.findUnique({ where: { id } });
  if (!before) return apiErrors.notFound();

  const department = await prisma.department.update({
    where: { id },
    data: parsed.data,
  });
  await recordAuditEvent({
    actorId: ctx.userId,
    action: "department.update",
    entityType: "Department",
    entityId: department.id,
    before,
    after: department,
  });

  return NextResponse.json(department);
}
