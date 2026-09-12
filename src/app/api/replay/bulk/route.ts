type BulkReplayBody = { eventIds: string[]; alternativeDestination?: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as BulkReplayBody;
    const { eventIds, alternativeDestination } = body;

    if (!Array.isArray(eventIds) || eventIds.length === 0) {
      return applySecurityHeaders(json({ error: "Invalid event IDs" }, 400));
    }

    // Mock bulk replay
    return applySecurityHeaders(json({
      success: true,
      replayed: eventIds.length,
      queued: eventIds.map((id: string) => ({
        eventId: id,
        status: "queued",
        queuedAt: new Date().toISOString()
      }))
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
