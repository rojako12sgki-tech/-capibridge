import { NextRequest } from "next/server";
import { signOut, getCurrentAuthSession } from "@/lib/auth/auth";
import { error, json } from "@/lib/http/api-response";
import { getRequiredEnv } from "@/lib/env";
import { validateCsrfToken } from "@/lib/security/csrf";
import { applySecurityHeaders } from "@/lib/security/headers";
import { clearSessionCookie } from "@/lib/session";

export async function POST(request: NextRequest) {
  const csrfValid = await validateCsrfToken(request);
  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  const baseUrl = getRequiredEnv("BASE_URL");

  const session = await getCurrentAuthSession();
  if (!session) {
    await clearSessionCookie();
    return applySecurityHeaders(json({ ok: true }, 200));
  }

  // In a real implementation you would use a DB here
  await signOut(session.sessionId);
  await clearSessionCookie();

  return applySecurityHeaders(json({ ok: true }, 200));
}