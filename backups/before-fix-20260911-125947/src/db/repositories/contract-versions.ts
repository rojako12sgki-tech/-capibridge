import type { Db } from "../client";
import { contractVersions } from "../schema";
import { eq, and } from "drizzle-orm";

export type ContractVersion = typeof contractVersions.$inferSelect;
export type NewContractVersion = typeof contractVersions.$inferInsert;

export async function createContractVersion(db: Db, data: NewContractVersion): Promise<ContractVersion> {
  const results = await db.insert(contractVersions).values(data).returning();
  return results[0];
}

export async function getContractVersions(db: Db, contractId: string): Promise<ContractVersion[]> {
  return await db.select()
    .from(contractVersions)
    .where(eq(contractVersions.contractId, contractId));
}

export async function getCurrentVersion(db: Db, contractId: string): Promise<ContractVersion | null> {
  const results = await db.select()
    .from(contractVersions)
    .where(and(eq(contractVersions.contractId, contractId), eq(contractVersions.isCurrent, true)))
    .limit(1);
  return results[0] || null;
}

export async function setCurrentVersion(db: Db, contractId: string, versionId: string): Promise<void> {
  // Unset current
  await db.update(contractVersions)
    .set({ isCurrent: false })
    .where(eq(contractVersions.contractId, contractId));
  
  // Set new current
  await db.update(contractVersions)
    .set({ isCurrent: true })
    .where(eq(contractVersions.id, versionId));
}
