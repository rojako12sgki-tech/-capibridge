import type { Db } from "../../db/client";
import { createAuditLog } from "../../db/repositories/audit-logs";

export async function audit(
  db: Db,
  action: string,
  userId: string | null,
  workspaceId: string | null,
  resourceType: string | null,
  resourceId: string | null,
  metadata: Record<string, unknown> | null
): Promise<void> {
  await createAuditLog(db, {
    action,
    userId,
    workspaceId,
    resourceType,
    resourceId,
    metadata: metadata ? JSON.stringify(metadata) : null
  });
}
