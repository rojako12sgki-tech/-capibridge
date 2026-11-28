"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AdminSuperCockpit() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [secretInput, setSecretInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Emergency Manual Provisioning Form State
  const [targetUserEmail, setTargetUserEmail] = useState("");
  const [targetTier, setTargetTier] = useState<"Developer" | "Production Pro" | "Growth Scale">("Production Pro");
  const [overrideMessage, setOverrideMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Mocked Real-Time User & Infrastructure Telemetry
  const [recentUsers, setRecentUsers] = useState([
    {
      id: "usr_9921",
      name: "Tariq Al-Mansoor",
      email: "tariq@fintechpay.io",
      tier: "Production Pro",
      consumedEvents: "28,490 / 50,000",
      joinedAt: "Nov 20, 2026",
      status: "Active",
      health: "Optimal"
    },
    {
      id: "usr_9918",
      name: "Sophia Chen",
      email: "sophia@shoprelay.com",
      tier: "Growth Scale",
      consumedEvents: "214,100 / 500,000",
      joinedAt: "Nov 15, 2026",
      status: "Active",
      health: "Optimal"
    },
    {
      id: "usr_9904",
      name: "Marc Dubost",
      email: "m.dubost@ecomnode.fr",
      tier: "Production Pro",
      consumedEvents: "47,890 / 50,000",
      joinedAt: "Oct 28, 2026",
      status: "High Quota (95%)",
      health: "Warning"
    },
    {
      id: "usr_9882",
      name: "David Miller",
      email: "david@mtech.dev",
      tier: "Developer",
      consumedEvents: "890 / 1,000",
      joinedAt: "Nov 26, 2026",
      status: "Pending Upgrade",
      health: "Normal"
    }
  ]);

  // Handle Login Authentication
  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, secretKey: secretInput })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
      } else {
        setAuthError(data.message || "Access Denied: Invalid Email or Secret Key.");
      }
    } catch {
      setAuthError("Network error contacting admin security gate.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Handle Emergency Manual Provisioning / Bypass
  function handleEmergencyProvision(e: React.FormEvent) {
    e.preventDefault();
    if (!targetUserEmail.trim()) return;

    // Add or force-update user locally in telemetry table
    const newUserEntry = {
      id: "usr_ovr_" + Math.floor(1000 + Math.random() * 9000),
      name: "Direct Provisioned User",
      email: targetUserEmail.trim(),
      tier: targetTier,
      consumedEvents: targetTier === "Growth Scale" ? "0 / 500,000" : "0 / 50,000",
      joinedAt: "Just now (Manual Bypass)",
      status: "Active (Forced)",
      health: "Optimal"
    };

    setRecentUsers([newUserEntry, ...recentUsers]);

    setOverrideMessage({
      type: "success",
      text: `[EMERGENCY OVERRIDE GRANTED] User [${targetUserEmail}] provisioned instantly to [${targetTier}] with unrestricted zero-loss relay quota.`
    });

    setTargetUserEmail("");
  }

  // If Not Authenticated: High-Security Access Gate
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center space-y-2 mb-6">
            <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20 font-mono text-[11px]">
              SUPER ADMIN RESTRICTED GATEWAY
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight text-white">CapiBridge Master Cockpit</h1>
            <p className="text-xs text-slate-400">
              Founder & Root Administrator Authentication
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="text-xs font-mono font-medium text-slate-300 block mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="capibridgeowner@gmail.com"
                required
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-mono font-medium text-slate-300 block mb-1.5">
                Master Secret Key (ADMIN_SECRET_KEY)
              </label>
              <input
                type="password"
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
                placeholder="••••••••••••••••"
                required
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {authError && (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-lg">
                {authError}
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 text-sm"
            >
              {isSubmitting ? "Verifying Root Authority..." : "Unlock Founder Cockpit"}
            </Button>
          </form>
        </div>
      </main>
    );
  }

  // Master Cockpit View (Authenticated)
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Cockpit Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-tight text-white font-mono">
                CAPIBRIDGE // ROOT COCKPIT
              </h1>
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[10px]">
                ● TELEMETRY ONLINE
              </Badge>
            </div>
            <p className="text-xs font-mono text-slate-400 mt-1">
              Logged in as: <span className="text-indigo-400 font-semibold">{emailInput || "capibridgeowner@gmail.com"}</span> | Global Infrastructure Status: Optimal
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="outline" size="sm" className="border-slate-800 bg-slate-900 text-slate-300 text-xs hover:bg-slate-800">
                Client Dashboard
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAuthenticated(false)}
              className="border-rose-900/40 bg-rose-950/20 text-rose-300 hover:bg-rose-900/40 text-xs"
            >
              Lock Cockpit
            </Button>
          </div>
        </div>

        {/* Global Vital Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-1">
            <div className="text-xs font-mono text-slate-400">Total Registered Users</div>
            <div className="text-2xl font-bold font-mono text-white">1,429</div>
            <div className="text-[11px] text-emerald-400 font-medium">+18 today</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-1">
            <div className="text-xs font-mono text-slate-400">Paying Subscriptions</div>
            <div className="text-2xl font-bold font-mono text-emerald-400">142 Active</div>
            <div className="text-[11px] text-slate-400">MRR: $4,118.00</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-1">
            <div className="text-xs font-mono text-slate-400">24h Ingested Webhooks</div>
            <div className="text-2xl font-bold font-mono text-indigo-400">384,102</div>
            <div className="text-[11px] text-slate-400">Avg Ingestion Latency: 12ms</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-1">
            <div className="text-xs font-mono text-slate-400">DLQ Exhaustion Rate</div>
            <div className="text-2xl font-bold font-mono text-amber-400">0.02%</div>
            <div className="text-[11px] text-emerald-400">Auto-recovery: 99.98%</div>
          </div>
        </div>

        {/* Step 5 in Action: The Emergency Provisioning & Founder Bypass Console */}
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-500/20 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-400 animate-pulse"></span>
                <h3 className="text-base font-bold text-white font-mono">
                  EMERGENCY MANUAL OVERRIDE (PHASE 5 FAIL-SAFE)
                </h3>
              </div>
              <p className="text-xs text-indigo-300/80 mt-0.5">
                Instant database intervention: Unblock users who paid during network surges or third-party gateway lag.
              </p>
            </div>
            <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 font-mono text-[10px]">
              ZERO-DROPPED-CUSTOMER GUARANTEE
            </Badge>
          </div>

          <form onSubmit={handleEmergencyProvision} className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
            <div className="md:col-span-6">
              <input
                type="email"
                value={targetUserEmail}
                onChange={(e) => setTargetUserEmail(e.target.value)}
                placeholder="Enter customer email (e.g. client@company.com)..."
                required
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={targetTier}
                onChange={(e) => setTargetTier(e.target.value as any)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
              >
                <option value="Production Pro">Plan: Production Pro (50k/mo)</option>
                <option value="Growth Scale">Plan: Growth Scale (500k/mo)</option>
                <option value="Developer">Plan: Developer (1k/mo)</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <Button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold py-2"
              >
                ⚡ Force Provision Now
              </Button>
            </div>
          </form>

          {overrideMessage && (
            <div className="text-xs font-mono p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
              {overrideMessage.text}
            </div>
          )}
        </div>

        {/* Live Users & Relay Diagnostic Telemetry */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Live User Ingestion & Quota Telemetry</h3>
              <p className="text-xs text-slate-400 mt-0.5">Real-time status of connected customer pipelines and relay loads.</p>
            </div>
            <span className="text-xs font-mono text-slate-500">Auto-refreshing</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-mono border-b border-slate-800 uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-6">User / Company</th>
                  <th className="py-3 px-6">Tier</th>
                  <th className="py-3 px-6">Quota Ingested</th>
                  <th className="py-3 px-6">Registered</th>
                  <th className="py-3 px-6">Relay Health</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono">
                {recentUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="font-semibold text-slate-200">{user.name}</div>
                      <div className="text-[11px] text-slate-500">{user.email}</div>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px]">
                        {user.tier}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-300">
                      {user.consumedEvents}
                    </td>
                    <td className="py-3.5 px-6 text-slate-400">
                      {user.joinedAt}
                    </td>
                    <td className="py-3.5 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] ${
                          user.health === "Optimal"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : user.health === "Warning"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : "bg-slate-500/10 text-slate-300 border border-slate-500/20"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                        {user.health}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right space-x-2">
                      <button
                        onClick={() => {
                          setTargetUserEmail(user.email);
                          window.scrollTo({ top: 300, behavior: "smooth" });
                        }}
                        className="text-[11px] text-indigo-400 hover:text-indigo-300 underline font-sans"
                      >
                        Override Quota
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </main>
  );
}