import type { Db } from "../client";
import { contractChanges } from "../schema";
import { eq, desc } from "drizzle-orm";

export type ContractChange = typeof contractChanges.$inferSelect;
export type NewContractChange = typeof contractChanges.$inferInsert;

export async function createContractChange(db: Db, data: NewContractChange): Promise<ContractChange> {
  const results = await db.insert(contractChanges).values(data).returning();
  return results[0];
}

export async function getContractChanges(db: Db, contractId: string, limit = 100): Promise<ContractChange[]> {
  return await db.select()
    .from(contractChanges)
    .where(eq(contractChanges.contractId, contractId))
    .orderBy(desc(contractChanges.detectedAt))
    .limit(limit);
}

export async function getBreakingChanges(db: Db, contractId: string): Promise<ContractChange[]> {
  return await db.select()
    .from(contractChanges)
    .where(eq(contractChanges.contractId, contractId))
    .orderBy(desc(contractChanges.detectedAt));
}
