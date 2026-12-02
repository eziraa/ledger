import { NextResponse } from "next/server";

import { getAuthContext } from "@/lib/auth/context";
import { apiErrors } from "@/lib/api/errors";
import { prisma } from "@/lib/db";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return apiErrors.unauthorized();

  const [items, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: ctx.userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.notification.count({ where: { userId: ctx.userId, readAt: null } }),
  ]);

  return NextResponse.json({ items, unreadCount });
}
