import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

function sha256(val: string): string {
  if (!val) return '';
  return crypto.createHash('sha256').update(val.trim().toLowerCase()).digest('hex');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, phone, event_name = 'Purchase', value = 0, currency = 'USD', pixel_id, access_token } = body;

    // تشفير بيانات العميل الحساسة طبقاً لمعايير Meta الرسمية
    const hashedEmail = sha256(email);
    const hashedPhone = sha256(phone);

    const payload = {
      data: [
        {
          event_name: event_name,
          event_time: Math.floor(Date.now() / 1000),
          action_source: "website",
          user_data: {
            em: hashedEmail ? [hashedEmail] : undefined,
            ph: hashedPhone ? [hashedPhone] : undefined,
          },
          custom_data: {
            currency: currency,
            value: Number(value),
          }
        }
      ]
    };

    // إرسال فعلي إلى Meta Graph API إذا توفرت المفاتيح
    const targetPixel = pixel_id || process.env.META_PIXEL_ID;
    const token = access_token || process.env.META_ACCESS_TOKEN;

    let metaResponse = { simulated: true };
    if (targetPixel && token) {
      const res = await fetch(`https://graph.facebook.com/v21.0/${targetPixel}/events?access_token=${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      metaResponse = await res.json();
    }

    return NextResponse.json({
      success: true,
      engine: 'META_CAPI_RELAY_PROD',
      event_id: 'evt_' + crypto.randomUUID().substring(0, 10),
      meta_response: metaResponse,
      normalized_payload: payload
    }, { status: 200 });

  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
