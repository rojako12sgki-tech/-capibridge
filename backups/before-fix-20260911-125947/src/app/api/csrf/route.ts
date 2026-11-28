import { NextResponse } from "next/server";
import { generateCsrfToken } from "@/lib/security/csrf";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET() {
  const token = await generateCsrfToken();
  return applySecurityHeaders(NextResponse.json({ token }));
}
