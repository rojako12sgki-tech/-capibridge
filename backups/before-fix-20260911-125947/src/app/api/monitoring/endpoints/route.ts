import { NextRequest } from "next/server";
import {
  createApiEndpointService,
  getApiEndpointsService
} from "@/features/monitoring/service";
import { json, error } from "@/lib/http/api-response";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import type { Env } from "@/types/env";

export async function GET(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  const session = await getCurrentAuthSession(db);
  if (!session) {
    return applySecurityHeaders(error("Unauthorized", 401));
  }

  const projectId = request.nextUrl.searchParams.get("projectId");
  if (!projectId) {
    return applySecurityHeaders(error("projectId required", 400));
  }

  try {
    const endpoints = await getApiEndpointsService(db, projectId);
    return applySecurityHeaders(json({ endpoints }));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to fetch endpoints";
    return applySecurityHeaders(error(message, 500));
  }
}

export async function POST(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  const csrfValid = await validateCsrfToken(request);
  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  const session = await getCurrentAuthSession(db);
  if (!session) {
    return applySecurityHeaders(error("Unauthorized", 401));
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const projectId = body.projectId as string | undefined;
    const name = body.name as string | undefined;
    const url = body.url as string | undefined;
    const method = body.method as string | undefined;
    const checkInterval = body.checkInterval as number | undefined;
    const timeout = body.timeout as number | undefined;

    if (!projectId || !name || !url) {
      return applySecurityHeaders(error("Missing required fields", 400));
    }

    const result = await createApiEndpointService(db, {
      projectId,
      name,
      url,
      method: method as any,
      checkInterval,
      timeout
    });

    return applySecurityHeaders(json({ endpointId: result.endpointId }, 201));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create endpoint";
    return applySecurityHeaders(error(message, 500));
  }
}
