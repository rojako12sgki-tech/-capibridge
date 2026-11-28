type DeleteReplayBody = { eventId: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as DeleteReplayBody;
    const { eventId } = body;

    // Mock deletion
    return applySecurityHeaders(json({
      success: true,
      deleted: {
        eventId,
        deletedAt: new Date().toISOString()
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
