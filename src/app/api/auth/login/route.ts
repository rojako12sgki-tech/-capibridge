import { NextRequest } from "next/server";
import { login } from "@/features/auth/service";
import { json, error } from "@/lib/http/api-response";
import { getClientIp, getUserAgent } from "@/lib/http/request";
import { validateCsrfToken } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";
import { setSessionCookie } from "@/lib/session";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateKey = `login:${ip ?? "unknown"}`;
  const rate = checkRateLimit(rateKey);
  if (!rate.allowed) {
    return applySecurityHeaders(error("Too many login attempts. Please wait a minute.", 429));
  }

  const csrfValid = await validateCsrfToken(request);
  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const rawEmail = body.email as string | undefined;
    const password = body.password as string | undefined;

    if (!rawEmail || !password) {
      return applySecurityHeaders(error("Please provide both email and password.", 400));
    }

    const email = rawEmail.trim().toLowerCase();
    const db = await getDb();
    const userAgent = getUserAgent(request);

    const result = await login(db, { email, password }, userAgent, ip);
    
    // Set authentication session cookie
    await setSessionCookie(result.sessionToken);

    return applySecurityHeaders(json({ userId: result.userId, sessionId: result.sessionId }, 200));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Invalid credentials";
    return applySecurityHeaders(error(message, 401));
  }
}
