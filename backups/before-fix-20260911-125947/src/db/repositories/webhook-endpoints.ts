import type { Db } from "../client";
import { webhookEndpoints } from "../schema";
import { eq, and } from "drizzle-orm";

export type WebhookEndpoint = typeof webhookEndpoints.$inferSelect;
export type NewWebhookEndpoint = typeof webhookEndpoints.$inferInsert;

export async function createWebhookEndpoint(db: Db, data: NewWebhookEndpoint): Promise<WebhookEndpoint> {
  const results = await db.insert(webhookEndpoints).values(data).returning();
  return results[0];
}

export async function getWebhookEndpointById(db: Db, id: string): Promise<WebhookEndpoint | null> {
  const results = await db.select().from(webhookEndpoints).where(eq(webhookEndpoints.id, id)).limit(1);
  return results[0] || null;
}

export async function getWebhookEndpointsByProject(db: Db, projectId: string): Promise<WebhookEndpoint[]> {
  return await db.select().from(webhookEndpoints).where(eq(webhookEndpoints.projectId, projectId));
}

export async function updateWebhookEndpoint(db: Db, id: string, data: Partial<NewWebhookEndpoint>): Promise<WebhookEndpoint | null> {
  const results = await db.update(webhookEndpoints)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(webhookEndpoints.id, id))
    .returning();
  return results[0] || null;
}

export async function deleteWebhookEndpoint(db: Db, id: string): Promise<void> {
  await db.delete(webhookEndpoints).where(eq(webhookEndpoints.id, id));
}

export async function getActiveWebhookEndpoints(db: Db): Promise<WebhookEndpoint[]> {
  return await db.select().from(webhookEndpoints).where(eq(webhookEndpoints.isActive, true));
}
