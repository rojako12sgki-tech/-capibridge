import { NextRequest } from "next/server";
import { signOutAll, getCurrentAuthSession } from "@/lib/auth/auth";
import { error, json } from "@/lib/http/api-response";
import { validateCsrfToken } from "@/lib/security/csrf";
import { applySecurityHeaders } from "@/lib/security/headers";
import { clearSessionCookie } from "@/lib/session";
import { createDb } from "@/db/client";
import type { Env } from "@/types/env";

export async function POST(request: NextRequest) {
  const csrfValid = await validateCsrfToken(request);

  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  const env = (request as NextRequest & { env?: Env }).env;
  const db = createDb(env);
  const session = await getCurrentAuthSession(db);

  if (session) {
    await signOutAll(db, session.user.id);
  }

  await clearSessionCookie();
  return applySecurityHeaders(json({ ok: true }, 200));
}
