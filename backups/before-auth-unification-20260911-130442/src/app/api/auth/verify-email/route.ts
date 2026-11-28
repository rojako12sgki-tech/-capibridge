import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");

  if (!token) {
    return applySecurityHeaders(error("Missing token", 400));
  }

  return applySecurityHeaders(json({ ok: true }, 200));
}
