import { Badge } from "../ui/badge";

export function SubscriptionBadge({ plan }: { plan: string }) {
  const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1);
  return <Badge variant="default">{planLabel}</Badge>;
}
