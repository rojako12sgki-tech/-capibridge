import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: [
      "100 webhook events/month",
      "50 API checks/month",
      "1 project",
      "Basic analytics",
      "Email support",
      "7-day retention"
    ],
    cta: "Get Started",
    popular: false
  },
  {
    name: "Pro",
    price: "$29",
    period: "month",
    features: [
      "10,000 webhook events/month",
      "5,000 API checks/month",
      "10 projects",
      "Advanced analytics",
      "Priority support",
      "30-day retention",
      "Contract Watch",
      "Replay Queue",
      "Custom webhooks"
    ],
    cta: "Start Free Trial",
    popular: true
  },
  {
    name: "Team",
    price: "$99",
    period: "month",
    features: [
      "Unlimited webhook events",
      "Unlimited API checks",
      "Unlimited projects",
      "Custom analytics",
      "24/7 priority support",
      "90-day retention",
      "Team collaboration",
      "SSO & SAML",
      "Custom integrations",
      "Dedicated success manager"
    ],
    cta: "Contact Sales",
    popular: false
  }
];

export default function PricingPage() {
  return (
    <main className="min-h-screen py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-white sm:text-5xl">
            Simple, transparent pricing
          </h1>
          <p className="mt-4 text-xl text-slate-400">
            Start free, scale as you grow
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`bg-slate-900/50 border-slate-800 ${
                plan.popular ? "ring-2 ring-blue-500 relative" : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-blue-500 text-white text-sm font-medium px-4 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-white">{plan.name}</CardTitle>
                <CardDescription className="text-slate-400">
                  {plan.price}/{plan.period}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-400">
                      <span className="text-green-400 flex-shrink-0">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="block mt-6">
                  <Button
                    className={`w-full ${
                      plan.popular
                        ? "bg-blue-600 hover:bg-blue-700 text-white"
                        : "bg-slate-800 hover:bg-slate-700 text-white"
                    }`}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-20 text-center">
          <h2 className="text-2xl font-bold text-white">Need a custom plan?</h2>
          <p className="mt-2 text-slate-400">
            We offer enterprise plans with custom features and SLAs
          </p>
          <Link href="/contact" className="inline-block mt-6">
            <Button variant="outline">Contact Sales</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
