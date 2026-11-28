import { NextRequest } from "next/server";
import {
  getPreferencesService,
  updatePreferencesService
} from "@/features/notifications/service";
import { json, error } from "@/lib/http/api-response";
import { getCurrentAuthSession } from "@/lib/auth/auth";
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

  const preferences = await getPreferencesService(db, session.user.id);
  return applySecurityHeaders(json({ preferences }));
}

export async function PUT(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  const session = await getCurrentAuthSession(db);
  if (!session) {
    return applySecurityHeaders(error("Unauthorized", 401));
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    await updatePreferencesService(db, session.user.id, {
      emailEnabled: body.emailEnabled as boolean | undefined,
      inAppEnabled: body.inAppEnabled as boolean | undefined,
      webhookFailed: body.webhookFailed as boolean | undefined,
      webhookDelivered: body.webhookDelivered as boolean | undefined,
      contractChanges: body.contractChanges as boolean | undefined,
      systemAlerts: body.systemAlerts as boolean | undefined
    });

    return applySecurityHeaders(json({ success: true }));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to update preferences";
    return applySecurityHeaders(error(message, 500));
  }
}
