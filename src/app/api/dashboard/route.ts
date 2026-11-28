import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";

export async function GET() {
  try {
    const db = await getDb();

    const [endpointsRes, eventsRes, failedEventsRes] = await Promise.all([
      db.query("SELECT COUNT(*) as count FROM webhook_endpoints;").catch(() => ({ rows: [{ count: 0 }] })),
      db.query("SELECT COUNT(*) as count FROM webhook_events;").catch(() => ({ rows: [{ count: 0 }] })),
      db.query("SELECT COUNT(*) as count FROM webhook_events WHERE status = 'failed';").catch(() => ({ rows: [{ count: 0 }] }))
    ]);

    const totalWebhooks = Number(endpointsRes.rows[0]?.count || 0);
    const totalEvents = Number(eventsRes.rows[0]?.count || 0);
    const failedEvents = Number(failedEventsRes.rows[0]?.count || 0);

    const successRate = totalEvents > 0 
      ? Number((((totalEvents - failedEvents) / totalEvents) * 100).toFixed(1)) 
      : 100;

    const stats = {
      totalProjects: 1,
      totalWebhooks,
      successRate,
      failedEvents,
      activeMonitors: totalWebhooks,
      contractChanges: 0,
      criticalIncidents: 0,
      apiChecks: totalEvents
    };

    return applySecurityHeaders(json({ stats }));
  } catch (err: any) {
    console.error("Dashboard error:", err);
    return applySecurityHeaders(json({
      stats: {
        totalProjects: 0,
        totalWebhooks: 0,
        successRate: 100,
        failedEvents: 0,
        activeMonitors: 0,
        contractChanges: 0,
        criticalIncidents: 0,
        apiChecks: 0
      }
    }));
  }
}
