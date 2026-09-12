type AddCreditsBody = { userId: string; amount: number; creditType: string; reason: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as AddCreditsBody;
    const { userId, amount, creditType, reason } = body;

    // Validate input
    if (!userId || !amount || !creditType || !reason) {
      return applySecurityHeaders(json({ error: "Missing required fields" }, 400));
    }

    // Mock implementation
    return applySecurityHeaders(json({
      success: true,
      transaction: {
        id: `txn_${Date.now()}`,
        userId,
        type: "manual_adjustment",
        amount,
        creditType,
        reason,
        createdAt: new Date().toISOString()
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
