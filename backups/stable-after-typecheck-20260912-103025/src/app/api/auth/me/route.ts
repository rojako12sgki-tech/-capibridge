import { NextRequest } from "next/server";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { createDb } from "@/db/client";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import type { Env } from "@/types/env";

export async function GET(request: NextRequest) {
  const env = (request as NextRequest & { env?: Env }).env;
  const db = createDb(env);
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
        avatarUrl: session.user.avatarUrl,
        role: session.user.role,
        createdAt: session.user.createdAt,
      },
    })
  );
}
