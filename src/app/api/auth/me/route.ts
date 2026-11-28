import { NextRequest } from "next/server";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { getDb } from "@/db/client";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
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
  } catch {
    return applySecurityHeaders(error("Unauthorized", 401));
  }
}
