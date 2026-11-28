import { NextRequest } from "next/server";
import { signOutAll, getCurrentAuthSession } from "@/lib/auth/auth";
import { error, json } from "@/lib/http/api-response";
import { validateCsrfToken } from "@/lib/security/csrf";
import { applySecurityHeaders } from "@/lib/security/headers";
import { clearSessionCookie } from "@/lib/session";

export async function POST(request: NextRequest) {
  const csrfValid = await validateCsrfToken(request);
  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  const session = await getCurrentAuthSession();
  if (!session) {
    await clearSessionCookie();
    return applySecurityHeaders(json({ ok: true }, 200));
  }

  await signOutAll(session.user.id);
  await clearSessionCookie();

  return applySecurityHeaders(json({ ok: true }, 200));
}
