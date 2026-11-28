import { Badge } from "../ui/badge";

const PLAN_LABELS: Record<string, string> = {
  free: "Free",
  solo: "Solo",
  pro: "Pro",
  team: "Team"
};

export function SubscriptionBadge({ plan }: { plan: string }) {
  const normalizedPlan = plan.toLowerCase();
  const planLabel = PLAN_LABELS[normalizedPlan] ?? "Free";

  return <Badge variant="default">{planLabel}</Badge>;
}
