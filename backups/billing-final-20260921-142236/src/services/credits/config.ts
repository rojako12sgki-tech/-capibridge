import { CreditPlan } from "./types";

export const CREDIT_PLANS: Record<string, CreditPlan> = {
  free: {
    id: "free",
    name: "Free",
    credits: {
      webhookEvents: 100,
      apiChecks: 50,
      replayOps: 10,
      contractWatches: 0
    },
    priceMonthly: 0,
    priceYearly: 0
  },
  solo: {
    id: "solo",
    name: "Solo",
    credits: {
      webhookEvents: 5000,
      apiChecks: 2000,
      replayOps: 100,
      contractWatches: 5
    },
    priceMonthly: 500,
    priceYearly: 5000
  },
  pro: {
    id: "pro",
    name: "Pro",
    credits: {
      webhookEvents: 50000,
      apiChecks: 25000,
      replayOps: 1000,
      contractWatches: 100
    },
    priceMonthly: 1350,
    priceYearly: 13500
  },
  team: {
    id: "team",
    name: "Team",
    credits: {
      webhookEvents: 250000,
      apiChecks: 100000,
      replayOps: 5000,
      contractWatches: 500
    },
    priceMonthly: 6900,
    priceYearly: 69000
  }
};

export const CREDIT_RATES = {
  webhookEvent: 1,
  apiCheck: 1,
  replayOperation: 2,
  contractWatch: 5
} as const;

export const REFERRAL_REWARDS = {
  signup: 0,
  activation: 50,
  paidSubscription: 100
} as const;

export const REFERRAL_RULES = {
  commissionRate: 0.2,
  commissionDurationMonths: 12,
  pendingDays: 30,
  payoutThresholdCents: 2500,
  maxMonthlyRewards: 5
} as const;

export const CREDIT_EXPIRY_DAYS = {
  free: 30,
  solo: 90,
  pro: 90,
  team: 365
} as const;
