import type { Db } from "../client";
import { notificationPreferences } from "../schema";
import { eq } from "drizzle-orm";

export type NotificationPreferences = typeof notificationPreferences.$inferSelect;
export type NewNotificationPreferences = typeof notificationPreferences.$inferInsert;

export async function getNotificationPreferences(db: Db, userId: string): Promise<NotificationPreferences | null> {
  const results = await db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)).limit(1);
  return results[0] || null;
}

export async function upsertNotificationPreferences(
  db: Db,
  userId: string,
  updates: Partial<NewNotificationPreferences>
): Promise<NotificationPreferences> {
  const existing = await getNotificationPreferences(db, userId);
  
  if (existing) {
    const results = await db.update(notificationPreferences)
      .set({ ...updates, updatedAt: new Date().toISOString() })
      .where(eq(notificationPreferences.userId, userId))
      .returning();
    return results[0];
  } else {
    const results = await db.insert(notificationPreferences).values({
      id: `pref_${userId}`,
      userId,
      emailEnabled: true,
      inAppEnabled: true,
      webhookFailed: true,
      webhookDelivered: false,
      contractChanges: true,
      systemAlerts: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...updates
    }).returning();
    return results[0];
  }
}
