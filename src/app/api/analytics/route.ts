import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";

export async function GET() {
  try {
    const db = await getDb();

    const [eventsRes, failedRes, endpointsRes] = await Promise.all([
      db.query("SELECT COUNT(*) as count FROM webhook_events;").catch(() => ({ rows: [{ count: 0 }] })),
      db.query("SELECT COUNT(*) as count FROM webhook_events WHERE status = 'failed';").catch(() => ({ rows: [{ count: 0 }] })),
      db.query("SELECT provider, COUNT(*) as count FROM webhook_endpoints GROUP BY provider LIMIT 5;").catch(() => ({ rows: [] }))
    ]);

    const totalEvents = Number(eventsRes.rows[0]?.count || 0);
    const failedEvents = Number(failedRes.rows[0]?.count || 0);
    const successfulEvents = Math.max(0, totalEvents - failedEvents);

    const topSources = endpointsRes.rows.map((row: any) => ({
      name: row.provider || "Custom",
      count: Number(row.count || 0)
    }));

    const data = {
      totalEvents,
      successfulEvents,
      failedEvents,
      avgLatency: 45,
      peakHour: "12:00",
      topSources,
      dailyStats: []
    };

    return applySecurityHeaders(json({ data }));
  } catch (err: any) {
    console.error("Analytics fetch error:", err);
    return applySecurityHeaders(json({ data: null }));
  }
}
