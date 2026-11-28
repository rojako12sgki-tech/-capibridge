import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { billingSubscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";

type UpdateSubscriptionBody = { planId: string; cancelAtPeriodEnd?: boolean };

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const session = await getCurrentAuthSession(db);
    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const body = (await request.json()) as UpdateSubscriptionBody;
    const { planId, cancelAtPeriodEnd } = body;

    if (!planId) {
      return applySecurityHeaders(error("planId is required", 400));
    }

    const existing = await db
      .select()
      .from(billingSubscriptions)
      .where(eq(billingSubscriptions.userId, session.userId))
      .limit(1);

    const now = new Date().toISOString();
    const subId = existing[0]?.id || `sub_${crypto.randomUUID()}`;

    if (existing.length > 0) {
      await db
        .update(billingSubscriptions)
        .set({
          planId,
          cancelAtPeriodEnd: cancelAtPeriodEnd ? 1 : 0,
          updatedAt: now,
          status: "active"
        })
        .where(eq(billingSubscriptions.id, subId));
    } else {
      await db.insert(billingSubscriptions).values({
        id: subId,
        userId: session.userId,
        provider: "cloudpaya",
        planId,
        status: "active",
        cancelAtPeriodEnd: cancelAtPeriodEnd ? 1 : 0,
        currentPeriodStart: now,
        createdAt: now,
        updatedAt: now
      });
    }

    return applySecurityHeaders(
      json({
        success: true,
        subscription: {
          id: subId,
          status: "active",
          plan: { id: planId, name: planId === "pro" ? "Pro Plan" : planId },
          cancelAtPeriodEnd: cancelAtPeriodEnd || false
        }
      })
    );
  } catch (err: any) {
    console.error("Subscription update error:", err);
    return applySecurityHeaders(error(err?.message || "Internal error", 500));
  }
}
