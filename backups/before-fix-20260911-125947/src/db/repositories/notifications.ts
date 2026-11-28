import type { Db } from "../client";
import { notifications } from "../schema";
import { eq, and, desc, sql } from "drizzle-orm";

export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;

export async function createNotification(db: Db, data: NewNotification): Promise<Notification> {
  const results = await db.insert(notifications).values(data).returning();
  return results[0];
}

export async function getNotificationsByUser(db: Db, userId: string, limit = 50, offset = 0): Promise<Notification[]> {
  return await db.select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getUnreadNotificationsCount(db: Db, userId: string): Promise<number> {
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  return result[0]?.count ?? 0;
}

export async function markNotificationAsRead(db: Db, id: string): Promise<Notification | null> {
  const results = await db.update(notifications)
    .set({
      isRead: true,
      readAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })
    .where(eq(notifications.id, id))
    .returning();
  return results[0] || null;
}

export async function markAllNotificationsAsRead(db: Db, userId: string): Promise<void> {
  await db.update(notifications)
    .set({
      isRead: true,
      readAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
}

export async function deleteNotification(db: Db, id: string): Promise<void> {
  await db.delete(notifications).where(eq(notifications.id, id));
}

export async function deleteOldNotifications(db: Db, userId: string, daysOld = 30): Promise<void> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  await db.delete(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        sql`created_at < ${cutoffDate.toISOString()}`
      )
    );
}
