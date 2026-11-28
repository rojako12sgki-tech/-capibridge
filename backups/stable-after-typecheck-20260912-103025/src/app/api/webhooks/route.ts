import { NextRequest } from "next/server";
import { json, error } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";
import { createDb } from "@/db/client";
import type { Env } from "@/types/env";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

let webhooks: any[] = [
  { id: "wh_1", url: "https://hooks.slack.com/xxx", events: ["breaking_change"], active: true },
  { id: "wh_2", url: "https://discord.com/api/webhooks/xxx", events: ["all"], active: false }
];

export async function GET() {
  try {
    if (IS_MOCK_MODE) {
      return applySecurityHeaders(json({ webhooks }));
    }
    return applySecurityHeaders(json({ webhooks: [] }));
  } catch (err: any) {
    return applySecurityHeaders(error("Failed to get webhooks", 500));
  }
}

type CreateWebhookBody = {
  url: string;
  events: string[];
};

type DeleteWebhookBody = {
  id: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as CreateWebhookBody;
    const { url, events } = body;

    if (!url || !events) {
      return applySecurityHeaders(error("Missing required fields", 400));
    }

    const webhook = {
      id: `wh_${Date.now()}`,
      url,
      events,
      active: true,
      createdAt: new Date().toISOString()
    };

    if (IS_MOCK_MODE) {
      webhooks.push(webhook);
      return applySecurityHeaders(json(webhook, 201));
    }

    return applySecurityHeaders(json(webhook, 201));
  } catch (err: any) {
    return applySecurityHeaders(error("Failed to create webhook", 500));
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json() as DeleteWebhookBody;
    const { id } = body;

    if (IS_MOCK_MODE) {
      webhooks = webhooks.filter(w => w.id !== id);
      return applySecurityHeaders(json({ deleted: true }));
    }

    return applySecurityHeaders(json({ deleted: true }));
  } catch (err: any) {
    return applySecurityHeaders(error("Failed to delete webhook", 500));
  }
}
