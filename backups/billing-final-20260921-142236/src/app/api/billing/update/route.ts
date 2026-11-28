import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { PLANS, type PlanId } from "@/constants/plans";

type UpdateSubscriptionBody = {
  planId?: unknown;
  cancelAtPeriodEnd?: unknown;
};

const PLAN_IDS = new Set<PlanId>(["free", "solo", "pro", "team"]);

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as UpdateSubscriptionBody;
    const { planId, cancelAtPeriodEnd } = body;

    if (typeof planId !== "string" || !PLAN_IDS.has(planId as PlanId)) {
      return applySecurityHeaders(
        json(
          {
            error: "Invalid planId",
            allowedPlans: Object.keys(PLANS)
          },
          400
        )
      );
    }

    if (
      cancelAtPeriodEnd !== undefined &&
      typeof cancelAtPeriodEnd !== "boolean"
    ) {
      return applySecurityHeaders(
        json({ error: "cancelAtPeriodEnd must be a boolean" }, 400)
      );
    }

    return applySecurityHeaders(
      json(
        {
          error: "Subscription updates are not configured yet",
          requestedPlan: PLANS[planId as PlanId].id,
          cancelAtPeriodEnd: cancelAtPeriodEnd === true
        },
        501
      )
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Invalid subscription request";

    return applySecurityHeaders(json({ error: message }, 400));
  }
}
