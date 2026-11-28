import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

type CancelSubscriptionBody = {
  subscriptionId?: unknown;
  reason?: unknown;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CancelSubscriptionBody;
    const { subscriptionId, reason } = body;

    if (
      typeof subscriptionId !== "string" ||
      subscriptionId.trim().length === 0
    ) {
      return applySecurityHeaders(
        json({ error: "subscriptionId is required" }, 400)
      );
    }

    if (reason !== undefined && typeof reason !== "string") {
      return applySecurityHeaders(
        json({ error: "reason must be a string" }, 400)
      );
    }

    return applySecurityHeaders(
      json(
        {
          error: "Subscription cancellation is not configured yet"
        },
        501
      )
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Invalid cancellation request";

    return applySecurityHeaders(json({ error: message }, 400));
  }
}
