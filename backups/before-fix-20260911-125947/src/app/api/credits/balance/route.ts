import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      return applySecurityHeaders(json({
        balance: {
          webhookEvents: { used: 750, limit: 1000, remaining: 250 },
          apiChecks: { used: 320, limit: 500, remaining: 180 },
          replayOps: { used: 45, limit: 100, remaining: 55 },
          subscriptionDays: { used: 15, limit: 30, remaining: 15 }
        },
        billingCycleEnds: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString()
      }));
    }

    return applySecurityHeaders(json({ balance: null }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
