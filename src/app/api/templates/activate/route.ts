type ActivateTemplateBody = { templateId: string; config?: Record<string, unknown> };

import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ActivateTemplateBody;
    const { templateId, config } = body;

    // Validate template exists
    const validTemplates = [
      "stripe_webhook_recovery",
      "shopify_order_events",
      "github_deployment_watch",
      "api_json_contract_watch",
      "slack_incident_alerts",
      "telegram_error_alerts",
      "n8n_retry_workflow",
      "make_webhook_recovery",
      "openapi_change_monitor"
    ];

    if (!validTemplates.includes(templateId)) {
      return applySecurityHeaders(json({ error: "Invalid template" }, 400));
    }

    // Mock activation
    return applySecurityHeaders(json({
      success: true,
      activation: {
        id: `act_${Date.now()}`,
        templateId,
        config,
        status: "active",
        createdAt: new Date().toISOString()
      }
    }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
