import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { billingPaymentOrders } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const session = await getCurrentAuthSession(db);
    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const orders = await db
      .select()
      .from(billingPaymentOrders)
      .where(eq(billingPaymentOrders.userId, session.userId))
      .orderBy(desc(billingPaymentOrders.createdAt))
      .limit(50);

    const invoices = orders.map((order: any) => ({
      id: order.id,
      amount: order.amount || 0,
      currency: order.currency || "USDT",
      status: order.status || "completed",
      created: order.createdAt,
      url: `/billing/orders/${order.id}`
    }));

    return applySecurityHeaders(json({ invoices }));
  } catch (err: any) {
    console.error("Invoices error:", err);
    return applySecurityHeaders(json({ invoices: [] }));
  }
}
