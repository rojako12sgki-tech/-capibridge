import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { PLANS, type PlanId } from "@/constants/plans";

const planOrder: PlanId[] = ["free", "solo", "pro", "team"];

const planFeatures: Record<PlanId, string[]> = {
  free: [
    "Limited free trial",
    "1 project",
    "Basic monitoring",
    "10 replay operations per month",
    "3-day retention"
  ],
  solo: [
    "3 projects",
    "Basic webhook recovery",
    "5 API monitors",
    "100 replay operations per month",
    "3 contract rules",
    "14-day retention"
  ],
  pro: [
    "10 projects",
    "Advanced webhook recovery",
    "25 API monitors",
    "1,000 replay operations per month",
    "10 contract rules",
    "Advanced notifications",
    "30-day retention"
  ],
  team: [
    "50 projects",
    "100 API monitors",
    "10,000 replay operations per month",
    "50 contract rules",
    "Team members and permissions",
    "Audit logs",
    "90-day retention"
  ]
};

const planCtas: Record<PlanId, string> = {
  free: "Get Started",
  solo: "Choose Solo",
  pro: "Choose Pro",
  team: "Choose Team"
};

export default function PricingPage() {
  return (
    <main className="min-h-screen py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-16 text-center">
          <h1 className="text-4xl font-bold text-white sm:text-5xl">
            Simple, transparent pricing
          </h1>

          <p className="mt-4 text-xl text-slate-400">
            Start free, then scale as your integration reliability needs grow.
          </p>

          <p className="mt-2 text-sm text-blue-300">
            Launch pricing is currently available.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-4">
          {planOrder.map((planId) => {
            const plan = PLANS[planId];
            const isPopular = planId === "pro";

            return (
              <Card
                key={plan.id}
                className={`relative border-slate-800 bg-slate-900/50 ${
                  isPopular ? "ring-2 ring-blue-500" : ""
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-blue-500 px-4 py-1 text-sm font-medium text-white">
                      Most Popular
                    </span>
                  </div>
                )}

                <CardHeader>
                  <CardTitle className="text-white">{plan.name}</CardTitle>

                  <CardDescription className="text-slate-400">
                    <span className="text-3xl font-bold text-white">
                      ${plan.priceUsd}
                    </span>
                    {planId === "free" ? " / free" : " / month"}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {planFeatures[planId].map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm text-slate-400"
                      >
                        <span className="flex-shrink-0 text-green-400">
                          ✓
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Link href="/signup" className="mt-6 block">
                    <Button
                      className={`w-full ${
                        isPopular
                          ? "bg-blue-600 text-white hover:bg-blue-700"
                          : "bg-slate-800 text-white hover:bg-slate-700"
                      }`}
                    >
                      {planCtas[planId]}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-20 text-center">
          <h2 className="text-2xl font-bold text-white">
            Need a custom plan?
          </h2>

          <p className="mt-2 text-slate-400">
            We offer enterprise plans with custom features and SLAs.
          </p>

          <Link href="/contact" className="mt-6 inline-block">
            <Button variant="outline">Contact Sales</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
