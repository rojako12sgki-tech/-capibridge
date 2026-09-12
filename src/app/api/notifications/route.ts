import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import { notifications } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import type { Env } from "@/types/env";

export async function GET(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  const session = await getCurrentAuthSession(db);
  if (!session) {
    return applySecurityHeaders(error("Unauthorized", 401));
  }

  const action = request.nextUrl.searchParams.get("action");

  if (action === "unread-count") {
    try {
      const allNotifications = await db.select()
        .from(notifications)
        .where(eq(notifications.userId, session.user.id));

      const unreadCount = allNotifications.filter((n: any) => !n.isRead).length;
      return applySecurityHeaders(json({ count: unreadCount }));
    } catch (err) {
      return applySecurityHeaders(json({ count: 0 }));
    }
  }

  const limit = parseInt(request.nextUrl.searchParams.get("limit") || "50");
  const offset = parseInt(request.nextUrl.searchParams.get("offset") || "0");

  try {
    const allNotifications = await db.select()
      .from(notifications)
      .where(eq(notifications.userId, session.user.id))
      .orderBy(desc(notifications.createdAt));

    const paginatedNotifications = allNotifications.slice(offset, offset + limit);

    const formattedNotifications = paginatedNotifications.map((n: any) => ({
      ...n,
      metadata: n.metadata ? JSON.parse(n.metadata) : null
    }));

    return applySecurityHeaders(json({ notifications: formattedNotifications }));
  } catch (err) {
    console.error("Failed to load notifications:", err);
    return applySecurityHeaders(json({ notifications: [] }));
  }
}

export async function PATCH(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  const session = await getCurrentAuthSession(db);
  if (!session) {
    return applySecurityHeaders(error("Unauthorized", 401));
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const notificationId = body.notificationId as string | undefined;
    const markAll = body.markAll as boolean | undefined;

    if (markAll) {
      const allNotifications = await db.select()
        .from(notifications)
        .where(eq(notifications.userId, session.user.id));

      for (const notification of allNotifications) {
        if (!notification.isRead) {
          await db.update(notifications)
            .set({
              isRead: true,
              readAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            })
            .where(eq(notifications.id, notification.id));
        }
      }
      return applySecurityHeaders(json({ success: true }));
    }

    if (!notificationId) {
      return applySecurityHeaders(error("notificationId required", 400));
    }

    await db.update(notifications)
      .set({
        isRead: true,
        readAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      .where(eq(notifications.id, notificationId));

    return applySecurityHeaders(json({ success: true }));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to update notification";
    return applySecurityHeaders(error(message, 500));
  }
}
