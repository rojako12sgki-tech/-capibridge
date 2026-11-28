import { NextResponse } from 'next/server';
import crypto from 'crypto';

function sha256(val: string) {
  return crypto.createHash('sha256').update(val.trim().toLowerCase()).digest('hex');
}

export async function POST(req: Request) {
  const start = performance.now();
  try {
    const body = await req.json();
    const { event_name, event_id, user_data = {}, custom_data = {} } = body;

    // محاكاة تحويل البيانات وفق معايير Meta CAPI الصارمة
    const hashedUserData: Record<string, any> = {
      client_ip_address: user_data.client_ip_address || "192.0.2.1",
      client_user_agent: user_data.client_user_agent || "Mozilla/5.0",
    };

    if (user_data.em) hashedUserData.em = [sha256(user_data.em)];
    if (user_data.ph) hashedUserData.ph = [sha256(user_data.ph.replace(/[^0-9]/g, ''))];

    const latency = (performance.now() - start).toFixed(1);

    // قياس درجة جودة المطابقة المحاكاة (EMQ Score)
    let score = 3.0;
    if (hashedUserData.em) score += 3.5;
    if (hashedUserData.ph) score += 2.0;
    if (hashedUserData.client_ip_address) score += 0.8;
    if (hashedUserData.client_user_agent) score += 0.7;

    return NextResponse.json({
      status: "success",
      events_received: 1,
      fbtrace_id: "Tr_" + crypto.randomBytes(8).toString('hex'),
      deduplication_status: event_id ? "DEDUPLICATION_KEY_ACTIVE" : "MISSING_EVENT_ID_WARNING",
      latency_ms: Number(latency) + 12, // Realistic edge network latency
      emq_score: Math.min(score, 10.0).toFixed(1),
      processed_payload: {
        event_name: event_name || "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: event_id || "evt_" + crypto.randomBytes(4).toString('hex'),
        user_data: hashedUserData,
        custom_data: custom_data
      }
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
