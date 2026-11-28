import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      const mockStats = {
        totalProjects: 3,
        totalWebhooks: 12,
        successRate: 98.5,
        failedEvents: 23,
        activeMonitors: 8,
        contractChanges: 2,
        criticalIncidents: 0,
        apiChecks: 1247
      };

      return applySecurityHeaders(json({ stats: mockStats }));
    }

    // Real database implementation would go here
    return applySecurityHeaders(json({
      stats: {
        totalProjects: 0,
        totalWebhooks: 0,
        successRate: 0,
        failedEvents: 0,
        activeMonitors: 0,
        contractChanges: 0,
        criticalIncidents: 0,
        apiChecks: 0
      }
    }));
  } catch (err: any) {
    console.error("Dashboard error:", err);
    return applySecurityHeaders(json({
      stats: {
        totalProjects: 0,
        totalWebhooks: 0,
        successRate: 0,
        failedEvents: 0,
        activeMonitors: 0,
        contractChanges: 0,
        criticalIncidents: 0,
        apiChecks: 0
      }
    }));
  }
}
