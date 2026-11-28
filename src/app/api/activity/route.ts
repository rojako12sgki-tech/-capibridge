import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";

export async function GET() {
  try {
    const db = await getDb();
    
    // استعلام آخر النشاطات من audit_logs أو webhook_events
    const res = await db.query(
      "SELECT id, action, resource, actor_email as user, created_at as timestamp FROM audit_logs ORDER BY created_at DESC LIMIT 20;"
    ).catch(() => ({ rows: [] }));

    return applySecurityHeaders(json({ activities: res.rows }));
  } catch (err: any) {
    console.error("Activity fetch error:", err);
    return applySecurityHeaders(json({ activities: [] }));
  }
}
