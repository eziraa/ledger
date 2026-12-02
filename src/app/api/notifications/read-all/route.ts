import { NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";

export async function POST() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  await prisma.notification.updateMany({
    where: { userId: ctx.userId, readAt: null },
    data: { readAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
