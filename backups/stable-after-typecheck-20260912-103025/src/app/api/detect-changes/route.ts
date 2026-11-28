type OpenApiSpec = {
  paths?: Record<string, unknown>;
  [key: string]: unknown;
};

type DetectChangesBody = {
  contractId: string;
  oldSpec: OpenApiSpec;
  newSpec: OpenApiSpec;
};
import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import { apiContracts, contractChanges } from "@/db/schema";
import type { Env } from "@/types/env";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function POST(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  try {
    const body = await request.json() as DetectChangesBody;
    const { contractId, oldSpec, newSpec } = body;

    if (!contractId || !oldSpec || !newSpec) {
      return applySecurityHeaders(error("Missing required fields", 400));
    }

    // Simple diff detection (mock implementation)
    const changes: any[] = [];

    // Compare endpoints
    const oldPaths = Object.keys(oldSpec.paths || {});
    const newPaths = Object.keys(newSpec.paths || {});

    const removed = oldPaths.filter(p => !newPaths.includes(p));
    const added = newPaths.filter(p => !oldPaths.includes(p));

    removed.forEach(path => {
      changes.push({
        id: `change_${Date.now()}_${path}`,
        contractId,
        changeType: "removal",
        severity: "high",
        path,
        method: null,
        description: `Removed endpoint ${path}`,
        detectedAt: new Date().toISOString()
      });
    });

    added.forEach(path => {
      changes.push({
        id: `change_${Date.now()}_${path}`,
        contractId,
        changeType: "addition",
        severity: "low",
        path,
        method: null,
        description: `Added endpoint ${path}`,
        detectedAt: new Date().toISOString()
      });
    });

    if (IS_MOCK_MODE) {
      return applySecurityHeaders(json({ changes, detected: changes.length > 0 }));
    }

    // Save to database
    if (changes.length > 0) {
      await db.insert(contractChanges).values(changes);
    }

    return applySecurityHeaders(json({ changes, detected: changes.length > 0 }));
  } catch (err: any) {
    console.error("Failed to detect changes:", err);
    return applySecurityHeaders(error("Failed to detect changes", 500));
  }
}
