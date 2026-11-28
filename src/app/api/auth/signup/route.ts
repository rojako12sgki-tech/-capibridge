import { NextRequest } from "next/server";
import { signup } from "@/features/auth/service";
import { json, error } from "@/lib/http/api-response";
import { validateCsrfToken } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";

export async function POST(request: NextRequest) {
  const rate = checkRateLimit("signup:global");
  if (!rate.allowed) {
    return applySecurityHeaders(error("Too many requests. Please try again shortly.", 429));
  }

  const csrfValid = await validateCsrfToken(request);
  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!email || !password || !name) {
      return applySecurityHeaders(error("All fields (name, email, password) are required.", 400));
    }

    const baseUrl = process.env.BASE_URL || "https://capibridge.fyi";
    const db = await getDb();

    const result = await signup(db, { email, password, name }, baseUrl);
    return applySecurityHeaders(json({ userId: result.userId, success: true }, 201));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Signup failed";
    return applySecurityHeaders(error(message, 400));
  }
}
