/**
 * Subscription Service
 * Manages user subscriptions and billing
 */

import { db } from "@/lib/db";
import { StripeClient } from "@/lib/integrations/stripe/client";

const stripe = new StripeClient({
  secretKey: process.env.STRIPE_SECRET_KEY!,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY!
});

interface Subscription {
  id: string;
  user_id: string;
  stripe_subscription_id: string;
  plan_id: string;
  status: string;
  current_period_start: Date;
  current_period_end: Date;
  cancel_at_period_end: boolean;
}

class SubscriptionService {
  /**
   * Create subscription
   */
  async createSubscription(userId: string, planId: string, paymentMethodId: string): Promise<Subscription> {
    // Get Stripe price ID for plan
    const priceId = this.getStripePriceId(planId);

    // Create Stripe customer if not exists
    const customerId = await this.getOrCreateStripeCustomer(userId);

    // Create Stripe subscription
    const stripeSubscription = await stripe.createSubscription(customerId, priceId);

    // Save to database
    const result = await db.query(
      `INSERT INTO subscriptions 
       (user_id, stripe_subscription_id, plan_id, status, current_period_start, current_period_end) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [
        userId,
        stripeSubscription.id,
        planId,
        stripeSubscription.status,
        new Date(stripeSubscription.current_period_start * 1000),
        new Date(stripeSubscription.current_period_end * 1000)
      ]
    );

    return result.rows[0];
  }

  /**
   * Update subscription plan
   */
  async updateSubscription(subscriptionId: string, newPlanId: string): Promise<Subscription> {
    const subscription = await this.getSubscription(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    const newPriceId = this.getStripePriceId(newPlanId);

    // Update in Stripe
    const updatedSubscription = await stripe.updateSubscription(subscription.stripe_subscription_id, newPriceId);

    // Update in database
    const result = await db.query(
      `UPDATE subscriptions 
       SET plan_id = $1, status = $2, updated_at = NOW() 
       WHERE id = $3 
       RETURNING *`,
      [newPlanId, updatedSubscription.status, subscriptionId]
    );

    return result.rows[0];
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string, atPeriodEnd: boolean = true): Promise<Subscription> {
    const subscription = await this.getSubscription(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Cancel in Stripe
    const canceledSubscription = await stripe.cancelSubscription(subscription.stripe_subscription_id, atPeriodEnd);

    // Update in database
    const result = await db.query(
      `UPDATE subscriptions 
       SET status = $1, cancel_at_period_end = $2, canceled_at = $3, updated_at = NOW() 
       WHERE id = $4 
       RETURNING *`,
      [canceledSubscription.status, atPeriodEnd, new Date(), subscriptionId]
    );

    return result.rows[0];
  }

  /**
   * Get user subscription
   */
  async getUserSubscription(userId: string): Promise<Subscription | null> {
    const result = await db.query(
      `SELECT * FROM subscriptions 
       WHERE user_id = $1 AND status IN ('active', 'trialing', 'past_due') 
       ORDER BY created_at DESC 
       LIMIT 1`,
      [userId]
    );

    return result.rows[0] || null;
  }

  /**
   * Get subscription by ID
   */
  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    const result = await db.query(
      `SELECT * FROM subscriptions WHERE id = $1`,
      [subscriptionId]
    );

    return result.rows[0] || null;
  }

  /**
   * Get Stripe price ID for plan
   */
  private getStripePriceId(planId: string): string {
    const priceMap: Record<string, string> = {
      'free': 'price_free',
      'pro': 'price_pro_monthly',
      'team': 'price_team_monthly'
    };
    return priceMap[planId] || 'price_pro_monthly';
  }

  /**
   * Get or create Stripe customer
   */
  private async getOrCreateStripeCustomer(userId: string): Promise<string> {
    const userResult = await db.query(
      `SELECT stripe_customer_id FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows[0]?.stripe_customer_id) {
      return userResult.rows[0].stripe_customer_id;
    }

    // Get user email
    const emailResult = await db.query(
      `SELECT email FROM users WHERE id = $1`,
      [userId]
    );

    // Create Stripe customer
    const customer = await stripe.createCustomer(emailResult.rows[0].email);

    // Save customer ID
    await db.query(
      `UPDATE users SET stripe_customer_id = $1 WHERE id = $2`,
      [customer.id, userId]
    );

    return customer.id;
  }

  /**
   * Check if user has active subscription
   */
  async hasActiveSubscription(userId: string): Promise<boolean> {
    const subscription = await this.getUserSubscription(userId);
    return subscription !== null && ['active', 'trialing'].includes(subscription.status);
  }

  /**
   * Get subscription status
   */
  async getSubscriptionStatus(userId: string): Promise<{
    hasSubscription: boolean;
    planId?: string;
    status?: string;
    currentPeriodEnd?: Date;
  }> {
    const subscription = await this.getUserSubscription(userId);

    if (!subscription) {
      return { hasSubscription: false };
    }

    return {
      hasSubscription: true,
      planId: subscription.plan_id,
      status: subscription.status,
      currentPeriodEnd: subscription.current_period_end
    };
  }
}

export const subscriptionService = new SubscriptionService();
