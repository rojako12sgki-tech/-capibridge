type ConnectIntegrationBody = { integrationId: string; credentials: Record<string, unknown> };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ConnectIntegrationBody;
    const { integrationId, credentials } = body;

    // Validate integration
    const validIntegrations = ["stripe", "slack", "discord", "telegram", "github"];
    if (!validIntegrations.includes(integrationId)) {
      return applySecurityHeaders(json({ error: "Invalid integration" }, 400));
    }

    // Mock connection
    return applySecurityHeaders(json({
      success: true,
      integration: {
        id: integrationId,
        status: "connected",
        connectedAt: new Date().toISOString()
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
