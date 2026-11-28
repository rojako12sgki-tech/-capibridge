import type { Db } from "../client";
import { apiIncidents } from "../schema";
import { eq, desc } from "drizzle-orm";

export type ApiIncident = typeof apiIncidents.$inferSelect;
export type NewApiIncident = typeof apiIncidents.$inferInsert;

export async function createApiIncident(db: Db, data: NewApiIncident): Promise<ApiIncident> {
  const results = await db.insert(apiIncidents).values(data).returning();
  return results[0];
}

export async function getApiIncidentsByEndpoint(db: Db, endpointId: string, limit = 50): Promise<ApiIncident[]> {
  return await db.select()
    .from(apiIncidents)
    .where(eq(apiIncidents.endpointId, endpointId))
    .orderBy(desc(apiIncidents.startedAt))
    .limit(limit);
}

export async function getActiveIncidents(db: Db): Promise<ApiIncident[]> {
  return await db.select()
    .from(apiIncidents)
    .where(eq(apiIncidents.status, "open"))
    .orderBy(desc(apiIncidents.startedAt));
}

export async function resolveIncident(db: Db, id: string, duration: number): Promise<ApiIncident | null> {
  const results = await db.update(apiIncidents)
    .set({
      status: "resolved",
      resolvedAt: new Date().toISOString(),
      duration,
      updatedAt: new Date().toISOString()
    })
    .where(eq(apiIncidents.id, id))
    .returning();
  return results[0] || null;
}
