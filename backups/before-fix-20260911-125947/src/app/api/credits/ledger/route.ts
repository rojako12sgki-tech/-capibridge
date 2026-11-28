import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    if (IS_MOCK_MODE) {
      const mockTransactions = [
        {
          id: "txn_1",
          type: "earn",
          amount: 100,
          creditType: "webhookEvents",
          description: "Referral reward",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "txn_2",
          type: "spend",
          amount: -50,
          creditType: "webhookEvents",
          description: "Webhook delivery",
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "txn_3",
          type: "expire",
          amount: -25,
          creditType: "apiChecks",
          description: "Credits expired",
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      return applySecurityHeaders(json({
        transactions: mockTransactions,
        pagination: { page, limit, total: mockTransactions.length }
      }));
    }

    return applySecurityHeaders(json({ transactions: [], pagination: { page, limit, total: 0 } }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
