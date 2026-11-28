import { NextRequest } from "next/server";
import { login } from "@/features/auth/service";
import { json, error } from "@/lib/http/api-response";
import { getClientIp, getUserAgent } from "@/lib/http/request";
import { validateCsrfToken } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import type { Env } from "@/types/env";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateKey = `login:${ip ?? "unknown"}`;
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
    const email = body.email as string | undefined;
    const password = body.password as string | undefined;

    if (!email || !password) {
      return applySecurityHeaders(error("Invalid input", 400));
    }

    const env = (request as any).env as Env;
    const db = createDb(env);
    const userAgent = getUserAgent(request);

    const result = await login(db, { email, password }, userAgent, ip);
    return applySecurityHeaders(json({ userId: result.userId, sessionId: result.sessionId }, 200));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Login failed";
    return applySecurityHeaders(error(message, 401));
  }
}
