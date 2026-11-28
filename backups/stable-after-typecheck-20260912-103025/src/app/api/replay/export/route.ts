type ExportReplayBody = { eventId: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ExportReplayBody;
    const { eventId } = body;

    // Mock export
    return applySecurityHeaders(json({
      success: true,
      export: {
        eventId,
        format: "json",
        downloadUrl: `https://api.capibridge.fyi/exports/${eventId}.json`,
        expiresAt: new Date(Date.now() + 3600000).toISOString()
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
