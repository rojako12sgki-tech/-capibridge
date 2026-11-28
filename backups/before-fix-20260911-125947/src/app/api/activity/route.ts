import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      const mockActivities = [
        { id: "a1", action: "created contract", resource: "Payment API", user: "admin", timestamp: new Date().toISOString() },
        { id: "a2", action: "updated webhook", resource: "Slack Notifications", user: "admin", timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: "a3", action: "detected breaking change", resource: "Users API", user: "system", timestamp: new Date(Date.now() - 7200000).toISOString() }
      ];
      return applySecurityHeaders(json({ activities: mockActivities }));
    }
    return applySecurityHeaders(json({ activities: [] }));
  } catch (err: any) {
    return applySecurityHeaders(json({ activities: [] }));
  }
}
