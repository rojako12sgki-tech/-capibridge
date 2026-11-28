import type { Db } from "../client";
import { webhookEvents } from "../schema";
import { eq, and, desc, sql } from "drizzle-orm";

export type WebhookEvent = typeof webhookEvents.$inferSelect;
export type NewWebhookEvent = typeof webhookEvents.$inferInsert;

export async function createWebhookEvent(db: Db, data: NewWebhookEvent): Promise<WebhookEvent> {
  const results = await db.insert(webhookEvents).values(data).returning();
  return results[0];
}

export async function getWebhookEventById(db: Db, id: string): Promise<WebhookEvent | null> {
  const results = await db.select().from(webhookEvents).where(eq(webhookEvents.id, id)).limit(1);
  return results[0] || null;
}

export async function getWebhookEventsByProject(db: Db, projectId: string, limit = 50, offset = 0): Promise<WebhookEvent[]> {
  return await db.select()
    .from(webhookEvents)
    .where(eq(webhookEvents.projectId, projectId))
    .orderBy(desc(webhookEvents.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getWebhookEventsByStatus(db: Db, status: 'failed' | 'pending' | 'processing' | 'delivered' | 'replayed', limit = 50): Promise<WebhookEvent[]> {
  return await db.select()
    .from(webhookEvents)
    .where(eq(webhookEvents.status, status as 'failed' | 'pending' | 'processing' | 'delivered' | 'replayed'))
    .orderBy(desc(webhookEvents.createdAt))
    .limit(limit);
}

export async function updateWebhookEvent(db: Db, id: string, data: Partial<NewWebhookEvent>): Promise<WebhookEvent | null> {
  const results = await db.update(webhookEvents)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(webhookEvents.id, id))
    .returning();
  return results[0] || null;
}

export async function getFailedWebhookEvents(db: Db, projectId?: string): Promise<WebhookEvent[]> {
  if (projectId) {
    return await db.select()
      .from(webhookEvents)
      .where(and(
        eq(webhookEvents.status, "failed"),
        eq(webhookEvents.projectId, projectId)
      ))
      .orderBy(desc(webhookEvents.createdAt));
  }
  return await db.select()
    .from(webhookEvents)
    .where(eq(webhookEvents.status, "failed"))
    .orderBy(desc(webhookEvents.createdAt));
}

export async function getWebhookEventsCount(db: Db, projectId?: string): Promise<number> {
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(webhookEvents);
  return result[0]?.count ?? 0;
}
