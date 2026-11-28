import type { Db } from "../client";
import { apiChecks } from "../schema";
import { eq, desc, sql } from "drizzle-orm";

export type ApiCheck = typeof apiChecks.$inferSelect;
export type NewApiCheck = typeof apiChecks.$inferInsert;

export async function createApiCheck(db: Db, data: NewApiCheck): Promise<ApiCheck> {
  const results = await db.insert(apiChecks).values(data).returning();
  return results[0];
}

export async function getApiChecksByEndpoint(db: Db, endpointId: string, limit = 100): Promise<ApiCheck[]> {
  return await db.select()
    .from(apiChecks)
    .where(eq(apiChecks.endpointId, endpointId))
    .orderBy(desc(apiChecks.checkedAt))
    .limit(limit);
}

export async function getApiChecksSuccessRate(db: Db, endpointId: string, hours = 24): Promise<number> {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  
  const result = await db.select({
    total: sql<number>`count(*)`,
    success: sql<number>`sum(CASE WHEN success = 1 THEN 1 ELSE 0 END)`
  })
    .from(apiChecks)
    .where(eq(apiChecks.endpointId, endpointId));
  
  if (!result[0] || result[0].total === 0) return 100;
  return Math.round((result[0].success / result[0].total) * 100);
}

export async function getApiChecksAvgResponseTime(db: Db, endpointId: string, hours = 24): Promise<number> {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  
  const result = await db.select({ avg: sql<number>`avg(response_time)` })
    .from(apiChecks)
    .where(eq(apiChecks.endpointId, endpointId));
  
  return Math.round(result[0]?.avg || 0);
}
