import { NextRequest } from "next/server";
import { getCurrentAuthSession, signOut } from "@/lib/auth/auth";
import { createDb } from "@/db/client";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { clearSessionCookie } from "@/lib/session";
import type { Env } from "@/types/env";

function getDb(request: NextRequest) {
  const env = (request as NextRequest & { env?: Env }).env;
  return createDb(env);
}

export async function GET(request: NextRequest) {
  try {
    const db = getDb(request);
    const session = await getCurrentAuthSession(db);

    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    return applySecurityHeaders(
      json({
        user: {
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
          role: session.user.role,
          createdAt: session.user.createdAt,
        },
      })
    );
  } catch (err) {
    console.error("Auth session error:", err);
    return applySecurityHeaders(error("Authentication failed", 500));
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = getDb(request);
    const session = await getCurrentAuthSession(db);

    if (session) {
      await signOut(db, session.sessionId);
    }

    await clearSessionCookie();
    return applySecurityHeaders(json({ ok: true }));
  } catch (err) {
    console.error("Logout error:", err);
    await clearSessionCookie();
    return applySecurityHeaders(error("Logout failed", 500));
  }
}

export async function POST() {
  return applySecurityHeaders(
    error("Use /api/auth/signup for registration", 405)
  );
}
