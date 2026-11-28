type LinkReferralBody = { userId: string };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as LinkReferralBody;
    const { userId } = body;

    // Generate unique referral code
    const referralCode = `ref_${userId}_${Date.now()}`;
    const referralLink = `https://capibridge.fyi/signup?ref=${referralCode}`;

    return applySecurityHeaders(json({
      success: true,
      referralCode,
      referralLink
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
