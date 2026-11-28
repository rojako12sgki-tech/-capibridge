import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      const mockData = {
        totalEvents: 1247,
        successfulEvents: 1198,
        failedEvents: 49,
        avgLatency: 187,
        peakHour: "14:00",
        topSources: [
          { name: "Stripe", count: 523 },
          { name: "GitHub", count: 312 },
          { name: "Slack", count: 245 }
        ],
        dailyStats: []
      };
      return applySecurityHeaders(json({ data: mockData }));
    }
    return applySecurityHeaders(json({ data: null }));
  } catch (err: any) {
    return applySecurityHeaders(json({ data: null }));
  }
}
