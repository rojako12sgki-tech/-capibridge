import { NextRequest } from "next/server";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { createDb } from "@/db/client";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import type { Env } from "@/types/env";

export async function GET(request: NextRequest) {
  try {
    const env = (request as NextRequest & { env?: Env }).env;
    const db = createDb(env);
    const session = await getCurrentAuthSession(db);

    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    return applySecurityHeaders(
      json({
        stats: {
          link: `https://capibridge.fyi/signup?ref=ref_${encodeURIComponent(
            session.user.id
          )}`,
          clicks: 0,
          signups: 0,
          activated: 0,
          paidSubscriptions: 0,
          creditsEarned: 0,
          creditsUsed: 0,
          creditsPending: 0
        }
      })
    );
  } catch (errorValue) {
    const message =
      errorValue instanceof Error
        ? errorValue.message
        : "Failed to load referral statistics";

    return applySecurityHeaders(json({ error: message }, 500));
  }
}
