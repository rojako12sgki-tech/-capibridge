import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET() {
  try {
    const templates = [
      {
        id: "stripe_webhook_recovery",
        name: "Stripe Webhook Recovery",
        description: "Automatically recover failed Stripe webhook events",
        category: "payments",
        setupTime: "5 minutes",
        integrations: ["stripe"],
        requiredPlan: "pro",
        features: [
          "Automatic retry on failure",
          "Exponential backoff",
          "Idempotency handling",
          "Slack notifications"
        ],
        videoUrl: "https://youtube.com/watch?v=mock1",
        docsUrl: "https://docs.capibridge.fyi/templates/stripe"
      },
      {
        id: "shopify_order_events",
        name: "Shopify Order Events",
        description: "Monitor and recover Shopify order webhooks",
        category: "ecommerce",
        setupTime: "10 minutes",
        integrations: ["shopify"],
        requiredPlan: "pro",
        features: [
          "Order creation tracking",
          "Payment status monitoring",
          "Fulfillment webhooks",
          "Email notifications"
        ],
        videoUrl: "https://youtube.com/watch?v=mock2",
        docsUrl: "https://docs.capibridge.fyi/templates/shopify"
      },
      {
        id: "github_deployment_watch",
        name: "GitHub Deployment Watch",
        description: "Monitor GitHub deployment statuses",
        category: "development",
        setupTime: "15 minutes",
        integrations: ["github"],
        requiredPlan: "free",
        features: [
          "Deployment status tracking",
          "Environment monitoring",
          "Slack/Discord alerts",
          "Rollback detection"
        ],
        videoUrl: "https://youtube.com/watch?v=mock3",
        docsUrl: "https://docs.capibridge.fyi/templates/github"
      },
      {
        id: "api_json_contract_watch",
        name: "API JSON Contract Watch",
        description: "Detect breaking changes in JSON API responses",
        category: "monitoring",
        setupTime: "20 minutes",
        integrations: ["any"],
        requiredPlan: "pro",
        features: [
          "Schema validation",
          "Field change detection",
          "Breaking change alerts",
          "GitHub issue creation"
        ],
        videoUrl: "https://youtube.com/watch?v=mock4",
        docsUrl: "https://docs.capibridge.fyi/templates/contract-watch"
      },
      {
        id: "slack_incident_alerts",
        name: "Slack Incident Alerts",
        description: "Send incident notifications to Slack channels",
        category: "notifications",
        setupTime: "5 minutes",
        integrations: ["slack"],
        requiredPlan: "free",
        features: [
          "Real-time alerts",
          "Severity-based channels",
          "Rich formatting",
          "Threaded responses"
        ],
        videoUrl: "https://youtube.com/watch?v=mock5",
        docsUrl: "https://docs.capibridge.fyi/templates/slack"
      },
      {
        id: "telegram_error_alerts",
        name: "Telegram Error Alerts",
        description: "Instant error notifications via Telegram",
        category: "notifications",
        setupTime: "5 minutes",
        integrations: ["telegram"],
        requiredPlan: "free",
        features: [
          "Instant delivery",
          "Group/individual chats",
          "Rich formatting",
          "Action buttons"
        ],
        videoUrl: "https://youtube.com/watch?v=mock6",
        docsUrl: "https://docs.capibridge.fyi/templates/telegram"
      },
      {
        id: "n8n_retry_workflow",
        name: "n8n Retry Workflow",
        description: "Automated retry workflows with n8n",
        category: "automation",
        setupTime: "30 minutes",
        integrations: ["n8n"],
        requiredPlan: "team",
        features: [
          "Visual workflow builder",
          "Conditional retries",
          "Multi-step workflows",
          "Custom logic"
        ],
        videoUrl: "https://youtube.com/watch?v=mock7",
        docsUrl: "https://docs.capibridge.fyi/templates/n8n"
      },
      {
        id: "make_webhook_recovery",
        name: "Make Webhook Recovery",
        description: "Recover failed Make (Integromat) scenarios",
        category: "automation",
        setupTime: "25 minutes",
        integrations: ["make"],
        requiredPlan: "pro",
        features: [
          "Scenario monitoring",
          "Automatic retries",
          "Error handling",
          "Data preservation"
        ],
        videoUrl: "https://youtube.com/watch?v=mock8",
        docsUrl: "https://docs.capibridge.fyi/templates/make"
      },
      {
        id: "openapi_change_monitor",
        name: "OpenAPI Change Monitor",
        description: "Monitor OpenAPI specification changes",
        category: "monitoring",
        setupTime: "15 minutes",
        integrations: ["any"],
        requiredPlan: "pro",
        features: [
          "OpenAPI diff",
          "Breaking change detection",
          "Version comparison",
          "Automated reports"
        ],
        videoUrl: "https://youtube.com/watch?v=mock9",
        docsUrl: "https://docs.capibridge.fyi/templates/openapi"
      }
    ];

    return applySecurityHeaders(json({ templates }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
