import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { StripeClient } from "@/lib/integrations/stripe/client";

const IS_MOCK_MODE = !process.env.STRIPE_SECRET_KEY;

const stripe = IS_MOCK_MODE ? null : new StripeClient({
  secretKey: process.env.STRIPE_SECRET_KEY!,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY!,
});

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      return applySecurityHeaders(json({
        subscription: {
          id: "sub_mock_123",
          status: "active",
          plan: {
            id: "price_pro",
            name: "Pro",
            amount: 2900,
            currency: "usd",
            interval: "month"
          },
          currentPeriodStart: Date.now(),
          currentPeriodEnd: Date.now() + 30 * 24 * 60 * 60 * 1000,
          cancelAtPeriodEnd: false
        }
      }));
    }

    // Real implementation would fetch from database
    return applySecurityHeaders(json({ subscription: null }));
  } catch (err: any) {
    console.error("Billing subscription error:", err);
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
