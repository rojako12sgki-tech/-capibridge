import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest } from "next/server";
import { resetPassword } from "@/features/auth/service";
import { json, error } from "@/lib/http/api-response";
import { validateCsrfToken } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/http/request";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reset:${ip ?? "unknown"}`);

  if (!rate.allowed) {
    return applySecurityHeaders(error("Too many requests.", 429));
  }

  if (!(await validateCsrfToken(request))) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const token = typeof body.token === "string" ? body.token : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!token || !password) {
      return applySecurityHeaders(error("Invalid input", 400));
    }

    const { env } = await getCloudflareContext({ async: true });
    const db = createDb(env);

    await resetPassword(db, { token, password });

    return applySecurityHeaders(json({ ok: true }, 200));
  } catch (cause) {
    const message =
      cause instanceof Error
        ? cause.message
        : "Unable to reset password";

    return applySecurityHeaders(error(message, 400));
  }
}