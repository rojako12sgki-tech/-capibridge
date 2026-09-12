type DisconnectIntegrationBody = { integrationId: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as DisconnectIntegrationBody;
    const { integrationId } = body;

    // Mock disconnection
    return applySecurityHeaders(json({
      success: true,
      integration: {
        id: integrationId,
        status: "disconnected",
        disconnectedAt: new Date().toISOString()
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
