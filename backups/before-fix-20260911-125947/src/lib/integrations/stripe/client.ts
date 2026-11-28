/**
 * Stripe Payment Integration
 * Handles payments, subscriptions, and webhooks
 */

interface StripeConfig {
  secretKey: string;
  webhookSecret: string;
  publishableKey: string;
}

interface StripeCustomer {
  id: string;
  email: string;
  name?: string;
  metadata?: Record<string, string>;
}

interface StripeSubscription {
  id: string;
  customerId: string;
  status: 'active' | 'past_due' | 'incomplete' | 'canceled' | 'trialing' | 'unpaid';
  plan: {
    id: string;
    amount: number;
    currency: string;
    interval: 'day' | 'week' | 'month' | 'year';
  };
  currentPeriodStart: number;
  currentPeriodEnd: number;
  cancelAtPeriodEnd: boolean;
}

interface StripePaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'requires_capture' | 'succeeded' | 'canceled';
  customer?: string;
  metadata?: Record<string, string>;
}

interface StripeWebhookEvent {
  id: string;
  type: string;
  data: {
    object: any;
    previous_attributes?: any;
  };
  created: number;
}

class StripeClient {
  private config: StripeConfig;
  private baseUrl = 'https://api.stripe.com/v1';

  constructor(config: StripeConfig) {
    this.config = config;
  }

  private async request<T>(endpoint: string, options: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Authorization': `Bearer ${this.config.secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Stripe-Version': '2024-12-18.acacia',
    };

    const response = await fetch(url, {
      ...options,
      headers: { ...headers, ...options.headers },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Stripe API error');
    }

    return response.json();
  }

  // Customers
  async createCustomer(email: string, name?: string, metadata?: Record<string, string>): Promise<StripeCustomer> {
    const body = new URLSearchParams({ email });
    if (name) body.append('name', name);
    if (metadata) {
      Object.entries(metadata).forEach(([key, value]) => {
        body.append(`metadata[${key}]`, value);
      });
    }

    return this.request<StripeCustomer>('/customers', {
      method: 'POST',
      body,
    });
  }

  async getCustomer(customerId: string): Promise<StripeCustomer> {
    return this.request<StripeCustomer>(`/customers/${customerId}`, {
      method: 'GET',
    });
  }

  // Subscriptions
  async createSubscription(customerId: string, priceId: string, trialDays?: number): Promise<StripeSubscription> {
    const body = new URLSearchParams({
      customer: customerId,
      items: JSON.stringify([{ price: priceId }]),
    });

    if (trialDays) {
      body.append('trial_period_days', trialDays.toString());
    }

    return this.request<StripeSubscription>('/subscriptions', {
      method: 'POST',
      body,
    });
  }

  async getSubscription(subscriptionId: string): Promise<StripeSubscription> {
    return this.request<StripeSubscription>(`/subscriptions/${subscriptionId}`, {
      method: 'GET',
      'expand[]': 'latest_invoice.payment_intent',
    });
  }

  async cancelSubscription(subscriptionId: string, atPeriodEnd: boolean = false): Promise<StripeSubscription> {
    const body = new URLSearchParams();
    if (atPeriodEnd) {
      body.append('cancel_at_period_end', 'true');
    } else {
      body.append('prorate', 'true');
    }

    return this.request<StripeSubscription>(`/subscriptions/${subscriptionId}`, {
      method: atPeriodEnd ? 'POST' : 'DELETE',
      body,
    });
  }

  async updateSubscription(subscriptionId: string, priceId: string): Promise<StripeSubscription> {
    const body = new URLSearchParams({
      items: JSON.stringify([{ id: subscriptionId, price: priceId }]),
      proration_behavior: 'create_prorations',
    });

    return this.request<StripeSubscription>(`/subscriptions/${subscriptionId}`, {
      method: 'POST',
      body,
    });
  }

  // Payment Intents
  async createPaymentIntent(amount: number, currency: string, customerId?: string, metadata?: Record<string, string>): Promise<StripePaymentIntent> {
    const body = new URLSearchParams({
      amount: amount.toString(),
      currency,
    });

    if (customerId) body.append('customer', customerId);
    if (metadata) {
      Object.entries(metadata).forEach(([key, value]) => {
        body.append(`metadata[${key}]`, value);
      });
    }

    return this.request<StripePaymentIntent>('/payment_intents', {
      method: 'POST',
      body,
    });
  }

  // Webhooks
  verifyWebhookSignature(payload: string, signature: string, secret: string): StripeWebhookEvent {
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    const providedSignature = signature.replace('t=', '').split(',')[1];

    if (expectedSignature !== providedSignature) {
      throw new Error('Invalid webhook signature');
    }

    return JSON.parse(payload);
  }

  // Prices
  async getPrice(priceId: string) {
    return this.request(`/prices/${priceId}`, { method: 'GET' });
  }

  async listPrices(active: boolean = true, product?: string) {
    const params = new URLSearchParams();
    params.append('active', active.toString());
    if (product) params.append('product', product);
    params.append('expand[]', 'data.product');

    return this.request(`/prices?${params}`, { method: 'GET' });
  }
}

export { StripeClient };
export type { StripeConfig, StripeCustomer, StripeSubscription, StripePaymentIntent, StripeWebhookEvent };
