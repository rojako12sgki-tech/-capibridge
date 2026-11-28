import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest } from "next/server";
import { forgotPassword } from "@/features/auth/service";
import { json, error } from "@/lib/http/api-response";
import { getClientIp } from "@/lib/http/request";
import { validateCsrfToken } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateKey = `forgot:${ip ?? "unknown"}`;
  const rate = checkRateLimit(rateKey);

  if (!rate.allowed) {
    return applySecurityHeaders(error("Too many requests.", 429));
  }

  const csrfValid = await validateCsrfToken(request);

  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const email = body.email as string | undefined;

    if (!email) {
      return applySecurityHeaders(error("Invalid input", 400));
    }

    const { env } = await getCloudflareContext({ async: true });
    const db = createDb(env);
    const baseUrl = env.BASE_URL;

    await forgotPassword(db, { email, baseUrl });

    return applySecurityHeaders(json({ ok: true }, 200));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Request failed";

    return applySecurityHeaders(error(message, 400));
  }
}