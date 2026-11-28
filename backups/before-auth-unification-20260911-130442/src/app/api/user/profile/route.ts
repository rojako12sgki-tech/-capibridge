import { NextRequest } from "next/server";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET() {
  const session = await getCurrentAuthSession();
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
        role: session.user.role
      }
    }, 200)
  );
}
