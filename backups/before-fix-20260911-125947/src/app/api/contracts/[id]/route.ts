import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import { apiContracts, contractVersions, contractChanges } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { Env } from "@/types/env";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

// Mock data for contract details
const mockContractDetails: Record<string, any> = {
  "mock_1": {
    contract: {
      id: "mock_1",
      name: "Payment API",
      url: "https://api.example.com/payments/openapi.json",
      specType: "openapi",
      currentVersion: "2.1.0",
      versionsCount: 5,
      isActive: true,
      recentChanges: [
        {
          id: "c1",
          changeType: "addition",
          severity: "minor",
          path: "/api/payments/refund",
          method: "POST",
          description: "Added new refund endpoint",
          detectedAt: new Date().toISOString()
        },
        {
          id: "c2",
          changeType: "deprecation",
          severity: "moderate",
          path: "/api/payments/{id}",
          method: "GET",
          description: "Deprecated 'card_number' field in response",
          detectedAt: new Date(Date.now() - 86400000).toISOString()
        }
      ]
    },
    versions: [
      {
        id: "v1",
        version: "2.1.0",
        specUrl: "https://api.example.com/payments/openapi.json",
        createdAt: new Date().toISOString(),
        changeSummary: { breaking: 0, deprecations: 1, additions: 2 }
      },
      {
        id: "v2",
        version: "2.0.0",
        specUrl: "https://api.example.com/payments/openapi.json",
        createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
        changeSummary: { breaking: 1, deprecations: 0, additions: 3 }
      }
    ]
  },
  "mock_2": {
    contract: {
      id: "mock_2",
      name: "Users API",
      url: "https://api.example.com/users/openapi.json",
      specType: "openapi",
      currentVersion: "1.5.2",
      versionsCount: 8,
      isActive: true,
      recentChanges: [
        {
          id: "c3",
          changeType: "breaking",
          severity: "high",
          path: "/api/users/{id}",
          method: "PUT",
          description: "Required field 'email' added to request body",
          detectedAt: new Date(Date.now() - 172800000).toISOString()
        }
      ]
    },
    versions: [
      {
        id: "v1",
        version: "1.5.2",
        specUrl: "https://api.example.com/users/openapi.json",
        createdAt: new Date().toISOString(),
        changeSummary: { breaking: 1, deprecations: 0, additions: 1 }
      }
    ]
  },
  "mock_3": {
    contract: {
      id: "mock_3",
      name: "Legacy Orders API",
      url: "https://api.example.com/orders/swagger.json",
      specType: "swagger",
      currentVersion: "0.9.1",
      versionsCount: 3,
      isActive: false,
      recentChanges: []
    },
    versions: [
      {
        id: "v1",
        version: "0.9.1",
        specUrl: "https://api.example.com/orders/swagger.json",
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        changeSummary: { breaking: 0, deprecations: 2, additions: 0 }
      }
    ]
  }
};

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const env = (request as any).env as Env;
  const db = createDb(env);
  const contractId = params.id;

  try {
    if (IS_MOCK_MODE) {
      const details = mockContractDetails[contractId];
      if (!details) {
        return applySecurityHeaders(error("Contract not found", 404));
      }
      return applySecurityHeaders(json(details));
    }

    // Real database query
    const contracts = await db.select().from(apiContracts).where(eq(apiContracts.id, contractId));
    if (contracts.length === 0) {
      return applySecurityHeaders(error("Contract not found", 404));
    }

    const contract = contracts[0];
    const versions = await db.select().from(contractVersions).where(eq(contractVersions.contractId, contractId));
    const changes = await db.select().from(contractChanges).where(eq(contractChanges.contractId, contractId));

    return applySecurityHeaders(json({
      contract: {
        ...contract,
        versionsCount: versions.length,
        recentChanges: changes.slice(0, 10)
      },
      versions
    }));
  } catch (err: any) {
    console.error("Failed to get contract details:", err);
    return applySecurityHeaders(error("Failed to get contract details", 500));
  }
}
