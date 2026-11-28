import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { billingSubscriptions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const session = await getCurrentAuthSession(db);
    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    // جلب أحدث اشتراك للمستخدم من جدول billing_subscriptions
    const subs = await db
      .select()
      .from(billingSubscriptions)
      .where(eq(billingSubscriptions.userId, session.userId))
      .orderBy(desc(billingSubscriptions.createdAt))
      .limit(1);

    const activeSub = subs[0];

    if (!activeSub) {
      // المستخدم على الخطة المجانية / الافتراضية
      return applySecurityHeaders(json({
        subscription: {
          id: `free_${session.userId}`,
          status: "active",
          plan: {
            id: "plan_free",
            name: "Free Developer",
            amount: 0,
            currency: "USDT",
            interval: "month"
          },
          currentPeriodStart: new Date().toISOString(),
          currentPeriodEnd: null,
          cancelAtPeriodEnd: false
        }
      }));
    }

    return applySecurityHeaders(json({
      subscription: {
        id: activeSub.id,
        status: activeSub.status,
        plan: {
          id: activeSub.planId,
          name: activeSub.planId === "pro" ? "Pro Plan" : activeSub.planId,
          currency: "USDT",
          interval: "month"
        },
        currentPeriodStart: activeSub.currentPeriodStart,
        currentPeriodEnd: activeSub.currentPeriodEnd,
        cancelAtPeriodEnd: Boolean(activeSub.cancelAtPeriodEnd)
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(error(err?.message || "Failed to load subscription", 500));
  }
}
