import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const source = searchParams.get("source");

    if (IS_MOCK_MODE) {
      const mockEvents = [
        {
          id: "evt_1",
          webhookName: "Stripe Payment Events",
          source: "stripe.com",
          reason: "Destination timeout",
          attempts: 3,
          lastAttempt: new Date(Date.now() - 1800000).toISOString(),
          payload: { event: "payment.completed", amount: 9900 },
          status: "pending"
        },
        {
          id: "evt_2",
          webhookName: "GitHub Deployments",
          source: "github.com",
          reason: "HTTP 500 from destination",
          attempts: 5,
          lastAttempt: new Date(Date.now() - 900000).toISOString(),
          payload: { event: "deployment.created", repo: "myapp" },
          status: "pending"
        }
      ];

      let filtered = mockEvents;
      if (status) filtered = filtered.filter(e => e.status === status);
      if (source) filtered = filtered.filter(e => e.source === source);

      return applySecurityHeaders(json({ events: filtered }));
    }

    return applySecurityHeaders(json({ events: [] }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
