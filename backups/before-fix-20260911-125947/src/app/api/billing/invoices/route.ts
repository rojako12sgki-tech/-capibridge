import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.STRIPE_SECRET_KEY;

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      const mockInvoices = [
        {
          id: "inv_1",
          amount: 2900,
          currency: "usd",
          status: "paid",
          created: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          url: "https://invoice.stripe.com/i/mock1"
        },
        {
          id: "inv_2",
          amount: 2900,
          currency: "usd",
          status: "paid",
          created: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          url: "https://invoice.stripe.com/i/mock2"
        }
      ];
      return applySecurityHeaders(json({ invoices: mockInvoices }));
    }

    return applySecurityHeaders(json({ invoices: [] }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
