import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { billingSubscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";

type CancelSubscriptionBody = { subscriptionId?: string; reason?: string };

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const session = await getCurrentAuthSession(db);
    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const body = (await request.json().catch(() => ({}))) as CancelSubscriptionBody;
    const now = new Date().toISOString();

    const existing = await db
      .select()
      .from(billingSubscriptions)
      .where(eq(billingSubscriptions.userId, session.userId))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(billingSubscriptions)
        .set({
          status: "cancelled",
          cancelAtPeriodEnd: 1,
          canceledAt: now,
          updatedAt: now
        })
        .where(eq(billingSubscriptions.id, existing[0].id));
    }

    return applySecurityHeaders(
      json({
        success: true,
        subscription: {
          id: existing[0]?.id || "sub_none",
          status: "cancelled",
          canceledAt: now,
          reason: body.reason || "user_requested"
        }
      })
    );
  } catch (err: any) {
    console.error("Subscription cancel error:", err);
    return applySecurityHeaders(error(err?.message || "Internal error", 500));
  }
}
