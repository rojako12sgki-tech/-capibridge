import type { Db } from "../client";
import { apiEndpoints } from "../schema";
import { eq, and } from "drizzle-orm";

export type ApiEndpoint = typeof apiEndpoints.$inferSelect;
export type NewApiEndpoint = typeof apiEndpoints.$inferInsert;

export async function createApiEndpoint(db: Db, data: NewApiEndpoint): Promise<ApiEndpoint> {
  const results = await db.insert(apiEndpoints).values(data).returning();
  return results[0];
}

export async function getApiEndpointById(db: Db, id: string): Promise<ApiEndpoint | null> {
  const results = await db.select().from(apiEndpoints).where(eq(apiEndpoints.id, id)).limit(1);
  return results[0] || null;
}

export async function getApiEndpointsByProject(db: Db, projectId: string): Promise<ApiEndpoint[]> {
  return await db.select().from(apiEndpoints).where(eq(apiEndpoints.projectId, projectId));
}

export async function getActiveApiEndpoints(db: Db): Promise<ApiEndpoint[]> {
  return await db.select().from(apiEndpoints).where(eq(apiEndpoints.isActive, true));
}

export async function updateApiEndpoint(db: Db, id: string, data: Partial<NewApiEndpoint>): Promise<ApiEndpoint | null> {
  const results = await db.update(apiEndpoints)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(apiEndpoints.id, id))
    .returning();
  return results[0] || null;
}

export async function deleteApiEndpoint(db: Db, id: string): Promise<void> {
  await db.delete(apiEndpoints).where(eq(apiEndpoints.id, id));
}

export async function updateEndpointStatus(db: Db, id: string, status: string, lastCheckedAt: string): Promise<ApiEndpoint | null> {
  const results = await db.update(apiEndpoints)
    .set({
      lastStatus: status,
      lastCheckedAt,
      updatedAt: new Date().toISOString()
    })
    .where(eq(apiEndpoints.id, id))
    .returning();
  return results[0] || null;
}
