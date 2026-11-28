type CancelSubscriptionBody = { subscriptionId: string; reason?: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as CancelSubscriptionBody;
    const { subscriptionId, reason } = body;

    // Mock implementation
    return applySecurityHeaders(json({
      success: true,
      subscription: {
        id: subscriptionId,
        status: "canceled",
        canceledAt: new Date().toISOString(),
        reason
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
