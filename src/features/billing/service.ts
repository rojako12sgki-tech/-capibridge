export interface BillingStatus {
  plan: string;
  status: "active" | "cancelled" | "past_due";
  currentPeriodEnd: string | null;
}

export async function getBillingStatus(): Promise<BillingStatus> {
  return {
    plan: "free",
    status: "active",
    currentPeriodEnd: null
  };
}
