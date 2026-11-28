import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { StripeClient, StripeWebhookEvent } from "@/lib/integrations/stripe/client";
import { StripeWebhookProcessor } from "@/lib/integrations/stripe/webhook";

const stripe = new StripeClient({
  secretKey: process.env.STRIPE_SECRET_KEY!,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY!,
});

const webhookProcessor = new StripeWebhookProcessor();

// Register webhook handlers
import {
  subscriptionCreatedHandler,
  subscriptionUpdatedHandler,
  subscriptionDeletedHandler,
  invoicePaidHandler,
  invoicePaymentFailedHandler,
  customerDeletedHandler
} from "@/lib/integrations/stripe/webhook";

webhookProcessor.register(subscriptionCreatedHandler);
webhookProcessor.register(subscriptionUpdatedHandler);
webhookProcessor.register(subscriptionDeletedHandler);
webhookProcessor.register(invoicePaidHandler);
webhookProcessor.register(invoicePaymentFailedHandler);
webhookProcessor.register(customerDeletedHandler);

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return json({ error: 'Missing stripe-signature header' }, 400);
    }

    const event: StripeWebhookEvent = stripe.verifyWebhookSignature(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    await webhookProcessor.process(event);

    return json({ received: true });
  } catch (error: any) {
    console.error('Stripe webhook error:', error);
    return json({ error: error.message }, 400);
  }
}
