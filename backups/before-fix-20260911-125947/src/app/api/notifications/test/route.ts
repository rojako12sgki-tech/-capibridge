import { NextRequest } from "next/server";
import { createNotificationService } from "@/features/notifications/service";
import { json, error } from "@/lib/http/api-response";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import type { Env } from "@/types/env";

export async function POST(request: NextRequest) {
  const env = (request as any).env as Env;
  const db = createDb(env);

  const session = await getCurrentAuthSession(db);
  if (!session) {
    return applySecurityHeaders(error("Unauthorized", 401));
  }

  try {
    await createNotificationService(db, {
      userId: session.user.id,
      type: "success",
      title: "Test Notification",
      message: "This is a test notification to verify the system is working correctly.",
      link: "/notifications",
      metadata: { test: true }
    });

    return applySecurityHeaders(json({ success: true }));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create test notification";
    return applySecurityHeaders(error(message, 500));
  }
}
