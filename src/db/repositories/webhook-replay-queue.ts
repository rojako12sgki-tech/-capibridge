import type { Db } from "../client";
import { webhookReplayQueue } from "../schema";
import { eq, and, desc, sql } from "drizzle-orm";

export type WebhookReplayQueue = typeof webhookReplayQueue.$inferSelect;
export type NewWebhookReplayQueue = typeof webhookReplayQueue.$inferInsert;

export async function addToReplayQueue(db: Db, data: NewWebhookReplayQueue): Promise<WebhookReplayQueue> {
  const results = await db.insert(webhookReplayQueue).values(data).returning();
  return results[0];
}

export async function getReplayQueueItem(db: Db, id: string): Promise<WebhookReplayQueue | null> {
  const results = await db.select().from(webhookReplayQueue).where(eq(webhookReplayQueue.id, id)).limit(1);
  return results[0] || null;
}

export async function getReplayQueueByStatus(db: Db, status: 'queued' | 'completed' | 'failed' | 'processing'): Promise<WebhookReplayQueue[]> {
  return await db.select()
    .from(webhookReplayQueue)
    .where(eq(webhookReplayQueue.status, status as 'queued' | 'completed' | 'failed' | 'processing'))
    .orderBy(desc(webhookReplayQueue.scheduledAt));
}

export async function updateReplayQueueItem(db: Db, id: string, data: Partial<NewWebhookReplayQueue>): Promise<WebhookReplayQueue | null> {
  const results = await db.update(webhookReplayQueue)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(webhookReplayQueue.id, id))
    .returning();
  return results[0] || null;
}

export async function deleteReplayQueueItem(db: Db, id: string): Promise<void> {
  await db.delete(webhookReplayQueue).where(eq(webhookReplayQueue.id, id));
}

export async function getQueuedReplayItems(db: Db, limit = 10): Promise<WebhookReplayQueue[]> {
  return await db.select()
    .from(webhookReplayQueue)
    .where(eq(webhookReplayQueue.status, "queued"))
    .orderBy(webhookReplayQueue.scheduledAt)
    .limit(limit);
}
