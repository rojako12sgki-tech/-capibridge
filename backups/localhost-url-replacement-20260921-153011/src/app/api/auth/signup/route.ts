import { NextRequest } from "next/server";
import { signup } from "@/features/auth/service";
import { json, error } from "@/lib/http/api-response";
import { validateCsrfToken } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import type { Env } from "@/types/env";

export async function POST(request: NextRequest) {
  const rate = checkRateLimit("signup:global");
  if (!rate.allowed) {
    return applySecurityHeaders(error("Too many requests.", 429));
  }

  const csrfValid = await validateCsrfToken(request);
  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const email = body.email as string | undefined;
    const password = body.password as string | undefined;
    const name = body.name as string | undefined;

    if (!email || !password || !name) {
      return applySecurityHeaders(error("Invalid input", 400));
    }

    const env = (request as NextRequest & { env?: Env }).env;
    const db = createDb(env);
    const baseUrl = env?.BASE_URL || process.env.BASE_URL || "http://localhost:3000";

    const result = await signup(db, { email, password, name }, baseUrl);
    return applySecurityHeaders(json({ userId: result.userId }, 201));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Signup failed";
    return applySecurityHeaders(error(message, 400));
  }
}
