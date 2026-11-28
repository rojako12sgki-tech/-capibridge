import { NextRequest } from "next/server";
import { createWorkspaceService } from "@/features/workspaces/service";
import { json, error } from "@/lib/http/api-response";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { validateCsrfToken } from "@/lib/security/csrf";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import type { Env } from "@/types/env";

export async function POST(request: NextRequest) {
  const csrfValid = await validateCsrfToken(request);
  if (!csrfValid) {
    return applySecurityHeaders(error("Invalid CSRF token", 403));
  }

  const env = (request as any).env as Env;
  const db = createDb(env);

  const session = await getCurrentAuthSession(db);
  if (!session) {
    return applySecurityHeaders(error("Unauthorized", 401));
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const name = body.name as string | undefined;

    if (!name || name.trim().length < 2) {
      return applySecurityHeaders(error("Invalid workspace name", 400));
    }

    const result = await createWorkspaceService(db, { name: name.trim(), ownerId: session.user.id });
    return applySecurityHeaders(json({ workspaceId: result.workspaceId }, 201));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Create failed";
    return applySecurityHeaders(error(message, 400));
  }
}
