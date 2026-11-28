import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

export async function GET() {
  try {
    const integrations = [
      {
        id: "stripe",
        name: "Stripe",
        description: "Payment processing and subscriptions",
        category: "payments",
        status: "available",
        logo: "/integrations/stripe.svg"
      },
      {
        id: "slack",
        name: "Slack",
        description: "Team notifications and alerts",
        category: "notifications",
        status: "available",
        logo: "/integrations/slack.svg"
      },
      {
        id: "discord",
        name: "Discord",
        description: "Community notifications",
        category: "notifications",
        status: "available",
        logo: "/integrations/discord.svg"
      },
      {
        id: "telegram",
        name: "Telegram",
        description: "Instant messaging alerts",
        category: "notifications",
        status: "available",
        logo: "/integrations/telegram.svg"
      },
      {
        id: "github",
        name: "GitHub",
        description: "Issue tracking and deployments",
        category: "development",
        status: "available",
        logo: "/integrations/github.svg"
      },
      {
        id: "shopify",
        name: "Shopify",
        description: "E-commerce webhooks",
        category: "ecommerce",
        status: "coming_soon",
        logo: "/integrations/shopify.svg"
      },
      {
        id: "n8n",
        name: "n8n",
        description: "Workflow automation",
        category: "automation",
        status: "coming_soon",
        logo: "/integrations/n8n.svg"
      },
      {
        id: "make",
        name: "Make",
        description: "Visual automation",
        category: "automation",
        status: "coming_soon",
        logo: "/integrations/make.svg"
      },
      {
        id: "zapier",
        name: "Zapier",
        description: "App integrations",
        category: "automation",
        status: "coming_soon",
        logo: "/integrations/zapier.svg"
      }
    ];

    return applySecurityHeaders(json({ integrations }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}
