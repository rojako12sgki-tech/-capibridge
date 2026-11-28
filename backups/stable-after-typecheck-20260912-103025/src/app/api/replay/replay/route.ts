type ReplayBody = { eventId: string; alternativeDestination?: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ReplayBody;
    const { eventId, alternativeDestination } = body;

    // Mock replay
    return applySecurityHeaders(json({
      success: true,
      replay: {
        eventId,
        status: "queued",
        queuedAt: new Date().toISOString(),
        alternativeDestination
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
