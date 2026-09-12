import type { Db } from "../client";
import { auditLogs } from "../schema";
import type { AuditLog } from "../../types/database";

export async function createAuditLog(db: Db, data: Omit<AuditLog, "id" | "createdAt">): Promise<AuditLog> {
  const now = new Date().toISOString();
  const [log] = await db.insert(auditLogs).values({ ...data, createdAt: now }).returning();
  return log;
}
