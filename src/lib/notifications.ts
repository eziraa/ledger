import "server-only";

import { prisma } from "@/lib/db";
import type { NotificationType } from "@/generated/prisma/client";

/**
 * In-app notifications only (docs/13 Q32 "which notification channels are
 * approved" is unresolved) — this creates rows for the bell icon in the
 * dashboard header. If the company later approves email, add a channel
 * dispatch here without touching any of the call sites below.
 */
export async function createNotification(params: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}) {
  await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link,
    },
  });
}

export async function notifyMany(
  userIds: string[],
  params: {
    type: NotificationType;
    title: string;
    message: string;
    link?: string;
  },
) {
  const uniqueIds = [...new Set(userIds)];
  if (uniqueIds.length === 0) return;
  await prisma.notification.createMany({
    data: uniqueIds.map((userId) => ({ userId, ...params })),
  });
}
