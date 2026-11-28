/**
 * Credits Configuration
 */

import { CreditPlan } from './types';

export const CREDIT_PLANS: Record<string, CreditPlan> = {
  free: {
    id: 'free',
    name: 'Free',
    credits: {
      webhookEvents: 100,
      apiChecks: 50,
      replayOps: 10,
      contractWatches: 0
    },
    priceMonthly: 0,
    priceYearly: 0
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    credits: {
      webhookEvents: 10000,
      apiChecks: 5000,
      replayOps: 500,
      contractWatches: 10
    },
    priceMonthly: 2900,
    priceYearly: 29000
  },
  team: {
    id: 'team',
    name: 'Team',
    credits: {
      webhookEvents: -1, // unlimited
      apiChecks: -1,
      replayOps: -1,
      contractWatches: -1
    },
    priceMonthly: 9900,
    priceYearly: 99000
  }
};

export const CREDIT_RATES = {
  webhookEvent: 1,
  apiCheck: 1,
  replayOperation: 2,
  contractWatch: 5
};

export const REFERRAL_REWARDS = {
  signup: 0,      // No reward for just signup
  activation: 50, // Reward when referred user activates first integration
  paidSubscription: 100 // Reward when referred user pays
};

export const CREDIT_EXPIRY_DAYS = {
  free: 30,
  pro: 90,
  team: 365
};
