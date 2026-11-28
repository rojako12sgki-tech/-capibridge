"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function BillingPage() {
  const [isAnnual, setIsAnnual] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "plans" | "invoices">("overview");

  const currentPlan = {
    name: "Production Pro",
    status: "Active",
    renewsAt: "April 15, 2026",
    price: isAnnual ? "$23/mo (Billed annually)" : "$29/mo",
    eventsUsed: 14820,
    eventsTotal: 50000,
    retentionDays: 30,
    discountApplied: "41% Market Disruption Discount Active"
  };

  const usagePercent = Math.round((currentPlan.eventsUsed / currentPlan.eventsTotal) * 100);

  const upgradeTiers = [
    {
      name: "Developer",
      price: "$0",
      events: "1,000 / mo",
      retention: "3 days",
      current: false,
      cta: "Downgrade",
      variant: "outline" as const
    },
    {
      name: "Production Pro",
      price: isAnnual ? "$23" : "$29",
      marketPrice: "$49",
      events: "50,000 / mo",
      retention: "30 days (Encrypted DLQ)",
      current: true,
      cta: "Current Plan",
      variant: "default" as const
    },
    {
      name: "Growth Scale",
      price: isAnnual ? "$71" : "$89",
      marketPrice: "$149",
      events: "500,000 / mo",
      retention: "90 days (Cold Storage)",
      current: false,
      cta: "Upgrade to Growth",
      variant: "default" as const
    }
  ];

  const invoices = [
    { id: "INV-2026-003", date: "March 15, 2026", amount: "$29.00", status: "Paid", pdf: "#" },
    { id: "INV-2026-002", date: "February 15, 2026", amount: "$29.00", status: "Paid", pdf: "#" },
    { id: "INV-2026-001", date: "January 15, 2026", amount: "$29.00", status: "Paid", pdf: "#" }
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-white">Billing & Subscriptions</h1>
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                PRO Member
              </Badge>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Manage your webhook capacity, automated renewal cycles, and tax invoices.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="outline" className="border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-slate-800">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-3 text-sm font-medium transition-colors border-b-2 px-2 ${
              activeTab === "overview"
                ? "border-indigo-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            Plan Overview & Quota
          </button>
          <button
            onClick={() => setActiveTab("plans")}
            className={`pb-3 text-sm font-medium transition-colors border-b-2 px-2 ${
              activeTab === "plans"
                ? "border-indigo-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            Switch Plan (40% Off)
          </button>
          <button
            onClick={() => setActiveTab("invoices")}
            className={`pb-3 text-sm font-medium transition-colors border-b-2 px-2 ${
              activeTab === "invoices"
                ? "border-indigo-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            Invoice History
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 rounded-xl border border-slate-800 bg-slate-900/40 p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase text-slate-400">Current Subscription</div>
                  <div className="text-2xl font-bold text-white mt-1">{currentPlan.name}</div>
                  <div className="text-xs text-emerald-400 mt-0.5 font-medium">{currentPlan.discountApplied}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-white">{currentPlan.price}</div>
                  <div className="text-xs text-slate-400">Renews on {currentPlan.renewsAt}</div>
                </div>
              </div>

              {/* Quota Progress */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Monthly Ingested Events</span>
                  <span className="font-mono">{currentPlan.eventsUsed.toLocaleString()} / {currentPlan.eventsTotal.toLocaleString()} ({usagePercent}%)</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>DLQ Retention Window: {currentPlan.retentionDays} Days</span>
                  <span>Resets in 18 days</span>
                </div>
              </div>

              {/* Payment Method Card */}
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-12 rounded bg-slate-800 border border-slate-700 flex items-center justify-center font-mono text-[10px] font-bold text-slate-300">
                    VISA
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-200">Visa ending in •••• 4242</div>
                    <div className="text-[11px] text-slate-500">Expires 08/2028</div>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="border-slate-800 bg-slate-950 text-xs text-slate-300 hover:bg-slate-800">
                  Update Card
                </Button>
              </div>
            </div>

            {/* Quick Actions / Need Help */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Need higher capacity?</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Upgrading to the <strong>Growth Scale</strong> tier increases your throughput to 500,000 events/month, unlocks multi-region failover relays, and provides a direct engineering Slack channel.
                </p>
              </div>

              <div className="space-y-2 pt-6">
                <Button
                  onClick={() => setActiveTab("plans")}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  Upgrade Capacity (Save 40%)
                </Button>
                <Link href="/contact" className="block text-center text-xs text-slate-400 hover:text-slate-200 pt-1">
                  Request Custom SLA Contract
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Switch Plans */}
        {activeTab === "plans" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-slate-900/60 border border-slate-800 rounded-xl p-4">
              <div>
                <div className="text-sm font-semibold text-white">Billing Frequency</div>
                <div className="text-xs text-slate-400">Save an additional 20% by paying annually</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${!isAnnual ? "text-white font-bold" : "text-slate-400"}`}>Monthly</span>
                <button
                  onClick={() => setIsAnnual(!isAnnual)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    isAnnual ? "bg-indigo-600" : "bg-slate-800"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isAnnual ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
                <span className={`text-xs ${isAnnual ? "text-white font-bold" : "text-slate-400"}`}>
                  Annual <span className="text-emerald-400 font-normal">(2 Mos Free)</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {upgradeTiers.map((tier) => (
                <div
                  key={tier.name}
                  className={`rounded-xl border p-6 flex flex-col justify-between ${
                    tier.current
                      ? "border-indigo-500 bg-indigo-950/20 ring-1 ring-indigo-500/50"
                      : "border-slate-800 bg-slate-900/40"
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center">
                      <h4 className="text-base font-bold text-white">{tier.name}</h4>
                      {tier.current && (
                        <span className="text-[10px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded font-mono">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-white">{tier.price}</span>
                      <span className="text-xs text-slate-400">/mo</span>
                      {tier.marketPrice && (
                        <span className="ml-auto text-xs text-slate-500 line-through">
                          Market: {tier.marketPrice}
                        </span>
                      )}
                    </div>

                    <div className="mt-6 border-t border-slate-800 pt-4 space-y-2 text-xs text-slate-300">
                      <div>⚡ <strong>Volume:</strong> {tier.events}</div>
                      <div>🛡️ <strong>Retention:</strong> {tier.retention}</div>
                    </div>
                  </div>

                  <Button
                    disabled={tier.current}
                    variant={tier.current ? "outline" : "default"}
                    className={`mt-6 w-full text-xs font-semibold ${
                      tier.current
                        ? "border-slate-800 text-slate-400 bg-slate-900/40 cursor-default"
                        : "bg-indigo-600 hover:bg-indigo-500 text-white"
                    }`}
                  >
                    {tier.cta}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Invoices */}
        {activeTab === "invoices" && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-white">Payment Receipts & Tax Invoices</h3>
              <p className="text-xs text-slate-400 mt-0.5">Download your PDF receipts for corporate accounting.</p>
            </div>
            <div className="divide-y divide-slate-800">
              {invoices.map((inv) => (
                <div key={inv.id} className="px-6 py-4 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-slate-300 font-semibold">{inv.id}</span>
                    <span className="text-slate-400">{inv.date}</span>
                    <span className="rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 font-medium">
                      {inv.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-white">{inv.amount}</span>
                    <Button variant="outline" size="sm" className="h-7 text-[11px] border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800">
                      Download PDF
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}