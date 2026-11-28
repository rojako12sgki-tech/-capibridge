/**
 * Stripe Webhook Handler
 * Processes Stripe webhook events
 */

import { StripeWebhookEvent } from './client';

interface WebhookHandler {
  eventType: string;
  handle: (event: StripeWebhookEvent) => Promise<void>;
}

class StripeWebhookProcessor {
  private handlers: Map<string, WebhookHandler[]> = new Map();

  register(handler: WebhookHandler) {
    const existing = this.handlers.get(handler.eventType) || [];
    existing.push(handler);
    this.handlers.set(handler.eventType, existing);
  }

  async process(event: StripeWebhookEvent): Promise<void> {
    const handlers = this.handlers.get(event.type) || [];
    
    for (const handler of handlers) {
      try {
        await handler.handle(event);
      } catch (error) {
        console.error(`Error processing ${event.type}:`, error);
        throw error;
      }
    }
  }
}

// Event Handlers
const subscriptionCreatedHandler: WebhookHandler = {
  eventType: 'customer.subscription.created',
  handle: async (event) => {
    const subscription = event.data.object;
    console.log('Subscription created:', subscription.id);
    // Update database with new subscription
  }
};

const subscriptionUpdatedHandler: WebhookHandler = {
  eventType: 'customer.subscription.updated',
  handle: async (event) => {
    const subscription = event.data.object;
    console.log('Subscription updated:', subscription.id);
    // Update subscription status in database
  }
};

const subscriptionDeletedHandler: WebhookHandler = {
  eventType: 'customer.subscription.deleted',
  handle: async (event) => {
    const subscription = event.data.object;
    console.log('Subscription deleted:', subscription.id);
    // Mark subscription as canceled in database
  }
};

const invoicePaidHandler: WebhookHandler = {
  eventType: 'invoice.payment_succeeded',
  handle: async (event) => {
    const invoice = event.data.object;
    console.log('Invoice paid:', invoice.id);
    // Record successful payment
  }
};

const invoicePaymentFailedHandler: WebhookHandler = {
  eventType: 'invoice.payment_failed',
  handle: async (event) => {
    const invoice = event.data.object;
    console.log('Invoice payment failed:', invoice.id);
    // Send notification to user
  }
};

const customerDeletedHandler: WebhookHandler = {
  eventType: 'customer.deleted',
  handle: async (event) => {
    const customer = event.data.object;
    console.log('Customer deleted:', customer.id);
    // Clean up customer data
  }
};

export {
  StripeWebhookProcessor,
  subscriptionCreatedHandler,
  subscriptionUpdatedHandler,
  subscriptionDeletedHandler,
  invoicePaidHandler,
  invoicePaymentFailedHandler,
  customerDeletedHandler
};
