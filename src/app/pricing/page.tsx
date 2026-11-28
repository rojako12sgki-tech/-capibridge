"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(true);

  const plans = [
    {
      name: "Developer",
      marketPrice: "$0",
      priceMonthly: 0,
      priceAnnual: 0,
      description: "Forever free for local staging, testing, and side projects.",
      events: "1,000 events / mo",
      retention: "3 days DLQ retention",
      features: [
        "1,000 webhook events / mo",
        "500 API health checks",
        "3 endpoints / routes",
        "Automatic retries (Linear backoff)",
        "3-day Dead-Letter Queue (DLQ)",
        "Standard latency logs",
        "Community Slack & GitHub support"
      ],
      cta: "Start Free Forever",
      href: "/signup",
      popular: false
    },
    {
      name: "Production Pro",
      marketPrice: "$49",
      priceMonthly: 29,
      priceAnnual: 23,
      discountBadge: "Save 41% vs Hookdeck",
      description: "For live production SaaS & apps needing 100% webhook reliability.",
      events: "50,000 events / mo",
      retention: "30 days encrypted DLQ",
      features: [
        "50,000 webhook events / mo",
        "25,000 API health checks",
        "Unlimited endpoints & projects",
        "Full-Jitter Exponential Backoff",
        "OpenAPI Contract Watch & Healing",
        "30-day encrypted DLQ retention",
        "1-Click Idempotent Bulk Replays",
        "HMAC-SHA256 signature verification",
        "Priority Engineering Support (<2h)"
      ],
      cta: "Claim 40% Off Pro",
      href: "/signup?plan=pro",
      popular: true
    },
    {
      name: "Growth Scale",
      marketPrice: "$149",
      priceMonthly: 89,
      priceAnnual: 71,
      discountBadge: "Save 40% vs Market Standard",
      description: "For high-volume transaction workloads, FinTech, and multi-tenant platforms.",
      events: "500,000 events / mo",
      retention: "90 days cold DLQ",
      features: [
        "500,000 webhook events / mo",
        "Unlimited API health checks",
        "Unlimited team seats & RBAC",
        "Multi-region geo-failover relays",
        "90-day cold-storage DLQ retention",
        "Custom payload sanitation & masking",
        "SOC2 & GDPR readiness logging",
        "99.99% Uptime Guarantee (SLA)",
        "Dedicated engineer Slack bridge"
      ],
      cta: "Scale With Growth",
      href: "/signup?plan=growth",
      popular: false
    }
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-20 px-6 lg:px-8 selection:bg-indigo-500 selection:text-white">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 mb-4 px-3 py-1 text-xs">
            Direct Market Alternative: Save ~40% Against Industry Gateways
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Enterprise Webhook Resilience, <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              Fair & Transparent Pricing
            </span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-400">
            Stop overpaying legacy gateways. Same zero-loss guarantees and HMAC encryption at 40% lower operational cost.
          </p>

          {/* Billing Switcher (Monthly / Annual) */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <span className={`text-sm font-medium ${!isAnnual ? "text-white" : "text-slate-400"}`}>
              Monthly billing
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              aria-label="Toggle annual pricing"
              className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isAnnual ? "bg-indigo-600" : "bg-slate-800"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  isAnnual ? "translate-x-7" : "translate-x-0"
                }`}
              />
            </button>
            <span className={`text-sm font-medium flex items-center gap-1.5 ${isAnnual ? "text-white" : "text-slate-400"}`}>
              Annual billing
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400">
                2 Months Free
              </span>
            </span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid gap-8 lg:grid-cols-3 max-w-7xl mx-auto items-stretch">
          {plans.map((p) => {
            const currentPrice = isAnnual ? p.priceAnnual : p.priceMonthly;

            return (
              <div
                key={p.name}
                className={`relative flex flex-col justify-between rounded-2xl border p-8 transition-all ${
                  p.popular
                    ? "border-indigo-500 bg-slate-900/90 shadow-2xl shadow-indigo-500/20 ring-2 ring-indigo-500"
                    : "border-slate-800 bg-slate-900/40 hover:border-slate-700"
                }`}
              >
                {p.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-1 text-xs font-bold text-white uppercase tracking-wider shadow-md">
                    Top Choice for Startups
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="text-xl font-bold text-white">{p.name}</h3>
                    {p.discountBadge && (
                      <span className="text-[11px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                        {p.discountBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 min-h-[34px] mb-6">{p.description}</p>

                  {/* Price Section with Market Cross-Out */}
                  <div className="mb-6 rounded-xl bg-slate-950/60 border border-slate-800/80 p-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                        ${currentPrice}
                      </span>
                      <span className="text-sm font-mono text-slate-400">/month</span>
                      {p.priceMonthly > 0 && (
                        <div className="ml-auto text-right">
                          <span className="text-xs text-slate-500 line-through block">
                            Market: {p.marketPrice}/mo
                          </span>
                          <span className="text-xs font-bold text-emerald-400">
                            -40% OFF
                          </span>
                        </div>
                      )}
                    </div>
                    {isAnnual && p.priceMonthly > 0 && (
                      <p className="text-[11px] text-slate-400 mt-2 font-mono">
                        Billed annually (${currentPrice * 12}/year)
                      </p>
                    )}
                  </div>

                  <div className="border-t border-slate-800 pt-6 mb-8">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
                      Engineered Capabilities
                    </div>
                    <ul className="space-y-3 text-sm text-slate-300">
                      {p.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-3">
                          <svg
                            className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link href={p.href} className="w-full">
                  <Button
                    className={`w-full h-12 text-sm font-semibold transition-all ${
                      p.popular
                        ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30"
                        : "border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200"
                    }`}
                    variant={p.popular ? "default" : "outline"}
                  >
                    {p.cta}
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Value Proposition Box: Why We Are 40% More Affordable */}
        <div className="mt-20 rounded-2xl border border-slate-800 bg-slate-900/30 p-8 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 mb-3">
                Modern Cloud Economics
              </Badge>
              <h2 className="text-2xl font-bold text-white mb-3">
                Why is CapiBridge 40% cheaper than legacy tools?
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Legacy tools maintain bloated sales divisions and heavy legacy enterprise architectures. CapiBridge is built on modern distributed edge runtimes with ultra-low compute overhead. We pass 100% of these infrastructure efficiency gains directly to engineering teams.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
                <div className="text-2xl font-bold text-emerald-400">Zero</div>
                <div className="text-xs text-slate-400 mt-1">Payload Markup Costs</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
                <div className="text-2xl font-bold text-white">99.99%</div>
                <div className="text-xs text-slate-400 mt-1">Guaranteed SLA Uptime</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
                <div className="text-2xl font-bold text-indigo-400">14-Day</div>
                <div className="text-xs text-slate-400 mt-1">Trial with Zero Risk</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center">
                <div className="text-2xl font-bold text-cyan-400">1-Click</div>
                <div className="text-xs text-slate-400 mt-1">DLQ Bulk Replays</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}