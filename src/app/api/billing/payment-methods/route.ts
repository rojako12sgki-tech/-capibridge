type PaymentMethodBody = { paymentMethodId: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET() {
  try {
    const mockMethods = [
      {
        id: "pm_1",
        type: "card",
        card: {
          brand: "visa",
          last4: "4242",
          exp_month: 12,
          exp_year: 2025
        },
        isDefault: true
      }
    ];
    return applySecurityHeaders(json({ paymentMethods: mockMethods }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as PaymentMethodBody;
    const { paymentMethodId } = body;

    return applySecurityHeaders(json({
      success: true,
      paymentMethod: { id: paymentMethodId }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
