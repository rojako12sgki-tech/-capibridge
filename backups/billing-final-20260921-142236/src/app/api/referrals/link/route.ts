import { NextRequest } from "next/server";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { createDb } from "@/db/client";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import type { Env } from "@/types/env";

export async function POST(request: NextRequest) {
  try {
    const env = (request as NextRequest & { env?: Env }).env;
    const db = createDb(env);
    const session = await getCurrentAuthSession(db);

    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const referralCode = `ref_${session.user.id}`;
    const referralLink =
      `https://capibridge.fyi/signup?ref=${encodeURIComponent(referralCode)}`;

    return applySecurityHeaders(
      json({
        success: true,
        referralCode,
        referralLink
      })
    );
  } catch (errorValue) {
    const message =
      errorValue instanceof Error
        ? errorValue.message
        : "Failed to create referral link";

    return applySecurityHeaders(json({ error: message }, 500));
  }
}
