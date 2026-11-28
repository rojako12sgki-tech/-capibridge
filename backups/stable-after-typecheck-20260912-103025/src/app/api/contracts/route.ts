type ContractBody = { projectId: string; name: string; url: string; specType: string };

import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import { apiContracts } from "@/db/schema";
import type { Env } from "@/types/env";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

// Seed mock contracts
let mockContracts: any[] = [
  {
    id: "mock_1",
    projectId: "mock_project",
    name: "Payment API",
    url: "https://api.example.com/payments/openapi.json",
    specType: "openapi",
    currentVersion: "2.1.0",
    versionsCount: 5,
    recentChanges: [],
    isActive: true,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
  },
  {
    id: "mock_2",
    projectId: "mock_project",
    name: "Users API",
    url: "https://api.example.com/users/openapi.json",
    specType: "openapi",
    currentVersion: "1.5.2",
    versionsCount: 8,
    recentChanges: [],
    isActive: true,
    createdAt: new Date(Date.now() - 86400000 * 60).toISOString()
  },
  {
    id: "mock_3",
    projectId: "mock_project",
    name: "Legacy Orders API",
    url: "https://api.example.com/orders/swagger.json",
    specType: "swagger",
    currentVersion: "0.9.1",
    versionsCount: 3,
    recentChanges: [],
    isActive: false,
    createdAt: new Date(Date.now() - 86400000 * 90).toISOString()
  }
];

export async function GET(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  const projectId = request.nextUrl.searchParams.get("projectId");
  if (!projectId) {
    return applySecurityHeaders(error("projectId required", 400));
  }

  try {
    if (IS_MOCK_MODE) {
      return applySecurityHeaders(json({ contracts: mockContracts }));
    }

    const contracts = await db.select().from(apiContracts);
    return applySecurityHeaders(json({ contracts }));
  } catch (err: any) {
    console.error("Failed to get contracts:", err);
    return applySecurityHeaders(error("Failed to get contracts", 500));
  }
}

export async function POST(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  try {
    const body = await request.json() as ContractBody;
    const { projectId, name, url, specType } = body;

    if (!projectId || !name || !url || !specType) {
      return applySecurityHeaders(error("Missing required fields", 400));
    }

    if (IS_MOCK_MODE) {
      const newContract = {
        id: `mock_${Date.now()}`,
        projectId,
        name,
        url,
        specType,
        currentVersion: null,
        versionsCount: 0,
        recentChanges: [],
        isActive: true,
        createdAt: new Date().toISOString()
      };
      mockContracts.push(newContract);
      return applySecurityHeaders(json(newContract, 201));
    }

    const [newContract] = await db.insert(apiContracts).values({
      projectId,
      name,
      url,
      specType,
      isActive: true
    }).returning();

    return applySecurityHeaders(json(newContract, 201));
  } catch (err: any) {
    console.error("Failed to create contract:", err);
    return applySecurityHeaders(error("Failed to create contract", 500));
  }
}
