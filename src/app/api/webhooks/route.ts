import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { getDb } from "@/db/client";
import { getCurrentAuthSession } from "@/lib/auth/auth";
import { webhookEndpoints, projects } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { generateId, nowIso } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const session = await getCurrentAuthSession(db);
    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    // جلب مشاريع المستخدم أولاً
    const userProjects = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.workspaceId, session.userId))
      .limit(50);

    const projectIds = userProjects.map((p: { id: string }) => p.id);

    if (projectIds.length === 0) {
      return applySecurityHeaders(json({ webhooks: [] }));
    }

    const endpoints = await db
      .select()
      .from(webhookEndpoints)
      .where(inArray(webhookEndpoints.projectId, projectIds));

    return applySecurityHeaders(json({ webhooks: endpoints }));
  } catch (err: any) {
    return applySecurityHeaders(error(err?.message || "Failed to get webhooks", 500));
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const session = await getCurrentAuthSession(db);
    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const body = await request.json() as {
      projectId?: string;
      name?: string;
      url?: string;
      secret?: string;
    };

    const { projectId, name, url, secret } = body;
    if (!url || !name) {
      return applySecurityHeaders(error("Missing required fields (name, url)", 400));
    }

    const targetProjectId = projectId || session.userId;
    const newEndpoint = {
      id: generateId("wh"),
      projectId: targetProjectId,
      name,
      url,
      secret: secret || null,
      isActive: true,
      retryCount: 3,
      timeout: 30,
      createdAt: nowIso(),
      updatedAt: nowIso()
    };

    await db.insert(webhookEndpoints).values(newEndpoint);

    return applySecurityHeaders(json(newEndpoint, 201));
  } catch (err: any) {
    return applySecurityHeaders(error(err?.message || "Failed to create webhook", 500));
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = await getDb();
    const session = await getCurrentAuthSession(db);
    if (!session) {
      return applySecurityHeaders(error("Unauthorized", 401));
    }

    const body = await request.json() as { id?: string };
    if (!body.id) {
      return applySecurityHeaders(error("Webhook id required", 400));
    }

    await db.delete(webhookEndpoints).where(eq(webhookEndpoints.id, body.id));

    return applySecurityHeaders(json({ deleted: true }));
  } catch (err: any) {
    return applySecurityHeaders(error(err?.message || "Failed to delete webhook", 500));
  }
}
