import type { Db } from "../client";
import { apiContracts } from "../schema";
import { eq } from "drizzle-orm";

export type ApiContract = typeof apiContracts.$inferSelect;
export type NewApiContract = typeof apiContracts.$inferInsert;

export async function createApiContract(db: Db, data: NewApiContract): Promise<ApiContract> {
  const results = await db.insert(apiContracts).values(data).returning();
  return results[0];
}

export async function getApiContractById(db: Db, id: string): Promise<ApiContract | null> {
  const results = await db.select().from(apiContracts).where(eq(apiContracts.id, id)).limit(1);
  return results[0] || null;
}

export async function getApiContractsByProject(db: Db, projectId: string): Promise<ApiContract[]> {
  return await db.select().from(apiContracts).where(eq(apiContracts.projectId, projectId));
}

export async function updateApiContract(db: Db, id: string, data: Partial<NewApiContract>): Promise<ApiContract | null> {
  const results = await db.update(apiContracts)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(apiContracts.id, id))
    .returning();
  return results[0] || null;
}

export async function deleteApiContract(db: Db, id: string): Promise<void> {
  await db.delete(apiContracts).where(eq(apiContracts.id, id));
}
