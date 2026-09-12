import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      return applySecurityHeaders(json({
        stats: {
          link: "https://capibridge.fyi/ref/abc123",
          clicks: 47,
          signups: 12,
          activated: 8,
          paidSubscriptions: 3,
          creditsEarned: 150,
          creditsUsed: 50,
          creditsPending: 100
        }
      }));
    }

    return applySecurityHeaders(json({ stats: null }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
