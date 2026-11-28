export const PLAN_FREE = "free";
export const PLAN_PRO = "pro";
export const PLAN_BUSINESS = "business";

export interface PlanLimits {
  maxProjects: number;
  maxWebhookReplaysPerMonth: number;
  maxMonitoredEndpoints: number;
  maxContractRules: number;
}

export const PLAN_LIMITS: Record<string, PlanLimits> = {
  [PLAN_FREE]: {
    maxProjects: 3,
    maxWebhookReplaysPerMonth: 100,
    maxMonitoredEndpoints: 5,
    maxContractRules: 3
  },
  [PLAN_PRO]: {
    maxProjects: 25,
    maxWebhookReplaysPerMonth: 5_000,
    maxMonitoredEndpoints: 50,
    maxContractRules: 25
  },
  [PLAN_BUSINESS]: {
    maxProjects: 100,
    maxWebhookReplaysPerMonth: 50_000,
    maxMonitoredEndpoints: 200,
    maxContractRules: 100
  }
};
