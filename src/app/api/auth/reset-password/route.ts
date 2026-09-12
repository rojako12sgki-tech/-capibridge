import { NextRequest } from "next/server";
import { resetPassword } from "@/features/auth/service";
import { json, error } from "@/lib/http/api-response";
import { validateCsrfToken } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/http/request";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import type { Env } from "@/types/env";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateKey = `reset:${ip ?? "unknown"}`;
  const rate = checkRateLimit(rateKey);
  if (!rate.allowed) {
    return applySecurityHeaders(error("Too many requests.", 429));
  }

  const csrfValid = await validateCsrfToken(request);
  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const token = body.token as string | undefined;
    const password = body.password as string | undefined;

    if (!token || !password) {
      return applySecurityHeaders(error("Invalid input", 400));
    }

    const env = (request as any).env as Env;
    const db = createDb(env);

    await resetPassword(db, { token, password });
    return applySecurityHeaders(json({ ok: true }, 200));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Reset failed";
    return applySecurityHeaders(error(message, 400));
  }
}
