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
    return applySecurityHeaders(error("Too many requests. Please wait a few moments.", 429));
  }

  if (!(await validateCsrfToken(request))) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const email = typeof body.email === "string" ? body.email.trim() : "";

    if (!email) {
      return applySecurityHeaders(error("Please provide a valid email address.", 400));
    }

    const { env } = await getCloudflareContext({ async: true });
    const db = createDb(env);

    await forgotPassword(db, env, {
      email,
      baseUrl: env.BASE_URL || "https://capibridge.fyi"
    });

    return applySecurityHeaders(
      json({ ok: true, message: "If an account exists with that email, a password reset link has been dispatched." }, 200)
    );
  } catch (cause: any) {
    console.error("Forgot-password delivery failure:", cause);
    return applySecurityHeaders(
      error(cause?.message || "Failed to dispatch reset email. Please contact support.", 500)
    );
  }
}
