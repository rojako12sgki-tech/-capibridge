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
  const rate = checkRateLimit(`forgot:${ip ?? "unknown"}`);

  if (!rate.allowed) {
    return applySecurityHeaders(error("Too many requests.", 429));
  }

  if (!(await validateCsrfToken(request))) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const email = typeof body.email === "string" ? body.email : "";

    if (!email) {
      return applySecurityHeaders(error("Invalid input", 400));
    }

    const { env } = await getCloudflareContext({ async: true });
    const db = createDb(env);

    await forgotPassword(db, env, {
      email,
      baseUrl: env.BASE_URL
    });

    return applySecurityHeaders(json({ ok: true }, 200));
  } catch (cause) {
    console.error("Forgot-password error:", cause);

    return applySecurityHeaders(
      error(
        "If an account exists for that email, a reset link will be sent shortly.",
        200
      )
    );
  }
}