import {
  PLAN_FREE,
  type PlanId
} from "@/constants/plans";

export type BillingStatusValue =
  | "active"
  | "past_due"
  | "grace_period"
  | "cancelled"
  | "read_only"
  | "expired";

export interface BillingUsage {
  webhookEvents: number;
  apiChecks: number;
  replayOperations: number;
  contractChecks: number;
}

export interface BillingStatus {
  plan: PlanId;
  status: BillingStatusValue;
  startedAt: string | null;
  currentPeriodEnd: string | null;
  usage: BillingUsage;
}

const emptyUsage: BillingUsage = {
  webhookEvents: 0,
  apiChecks: 0,
  replayOperations: 0,
  contractChecks: 0
};

export async function getBillingStatus(): Promise<BillingStatus> {
  return {
    plan: PLAN_FREE,
    status: "active",
    startedAt: null,
    currentPeriodEnd: null,
    usage: { ...emptyUsage }
  };
}
