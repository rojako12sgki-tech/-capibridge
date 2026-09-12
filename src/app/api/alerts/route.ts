import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import { apiContracts, contractChanges } from "@/db/schema";
import type { Env } from "@/types/env";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  try {
    if (IS_MOCK_MODE) {
      return applySecurityHeaders(json({ alerts: [] }));
    }

    const changes = await db.select().from(contractChanges)
      .where((c: any) => c.changeType === "breaking" || c.changeType === "removal")
      .limit(50);

    const contracts = await db.select().from(apiContracts);
    const contractMap = new Map(contracts.map((c: { id: string; name: string }) => [c.id, c.name]));

    const alerts = changes.map((c: any) => ({
      id: c.id,
      type: c.changeType,
      severity: c.severity,
      contractName: contractMap.get(c.contractId) || "Unknown",
      message: c.description,
      createdAt: c.detectedAt
    }));

    return applySecurityHeaders(json({ alerts }));
  } catch (err: any) {
    console.error("Failed to load alerts:", err);
    return applySecurityHeaders(json({ alerts: [] }));
  }
}
