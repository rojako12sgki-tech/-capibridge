"use client";

import React, { useState } from "react";
import { 
  Zap, 
  ShieldCheck, 
  TrendingUp, 
  ArrowUpRight, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Sliders,
  Send
} from "lucide-react";
import { motion } from "framer-motion";

interface ConversionEvent {
  id: string;
  eventName: "Purchase" | "Lead" | "AddToCart" | "InitiateCheckout";
  source: "Server (CAPI)" | "Browser (Pixel)" | "Hybrid (Deduplicated)";
  emqScore: number; // 0 - 10
  value: number;
  currency: string;
  matchedFields: string[];
  timestamp: string;
  status: "Synced" | "Pending" | "Dropped";
}

export function ConversionsEngineView() {
  const [events, setEvents] = useState<ConversionEvent[]>([
    {
      id: "capi_tx_9011",
      eventName: "Purchase",
      source: "Hybrid (Deduplicated)",
      emqScore: 9.4,
      value: 189.50,
      currency: "USD",
      matchedFields: ["em (SHA256)", "ph", "client_ip", "client_user_agent", "fbp", "fbc"],
      timestamp: "1 min ago",
      status: "Synced"
    },
    {
      id: "capi_tx_9012",
      eventName: "Lead",
      source: "Server (CAPI)",
      emqScore: 8.6,
      value: 0.00,
      currency: "USD",
      matchedFields: ["em (SHA256)", "client_ip", "client_user_agent", "fbp"],
      timestamp: "4 mins ago",
      status: "Synced"
    },
    {
      id: "capi_tx_9013",
      eventName: "AddToCart",
      source: "Browser (Pixel)",
      emqScore: 5.8,
      value: 65.00,
      currency: "USD",
      matchedFields: ["client_ip", "client_user_agent"],
      timestamp: "12 mins ago",
      status: "Synced"
    }
  ]);

  const [simulating, setSimulating] = useState(false);

  const simulateIncomingConversion = () => {
    setSimulating(true);
    setTimeout(() => {
      const newEvent: ConversionEvent = {
        id: `capi_tx_${Math.floor(1000 + Math.random() * 9000)}`,
        eventName: "Purchase",
        source: "Hybrid (Deduplicated)",
        emqScore: +(8.5 + Math.random() * 1.3).toFixed(1),
        value: +(50 + Math.random() * 200).toFixed(2),
        currency: "USD",
        matchedFields: ["em (SHA256)", "ph", "client_ip", "fbp", "fbc"],
        timestamp: "Just now",
        status: "Synced"
      };
      setEvents((prev) => [newEvent, ...prev]);
      setSimulating(false);
    }, 800);
  };

  const averageEMQ = (
    events.reduce((acc, curr) => acc + curr.emqScore, 0) / events.length
  ).toFixed(1);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CAPI Conversions & EMQ Engine</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Server-side event dispatching to Meta Conversions API with real-time deduplication and quality scoring.
          </p>
        </div>

        <button
          onClick={simulateIncomingConversion}
          disabled={simulating}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-xs"
        >
          <Send className={`w-3.5 h-3.5 ${simulating ? "animate-pulse" : ""}`} />
          <span>{simulating ? "Dispatching..." : "Simulate Live Conversion"}</span>
        </button>
      </div>

      {/* Metric Cards - High-Stakes SaaS Benchmarking */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 bg-card border border-border rounded-xl shadow-xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Average EMQ Score</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight">{averageEMQ}</span>
            <span className="text-xs text-neutral-400">/ 10 (Great)</span>
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +18% match rate over standard browser pixel
          </p>
        </div>

        <div className="p-5 bg-card border border-border rounded-xl shadow-xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Deduplication Rate</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight">99.8%</span>
            <span className="text-xs text-neutral-400">Zero duplicates</span>
          </div>
          <p className="text-[11px] text-neutral-500">
            Matching server event_id with client browser pixel
          </p>
        </div>

        <div className="p-5 bg-card border border-border rounded-xl shadow-xs space-y-2">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Ad-Block Recovery</span>
            <Sliders className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight">34.2%</span>
            <span className="text-xs text-neutral-400">Bypassed</span>
          </div>
          <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">
            Conversions rescued from Safari ITP & uBlock
          </p>
        </div>
      </div>

      {/* Live Conversions Stream Table */}
      <div className="border border-border rounded-xl bg-card shadow-xs overflow-hidden">
        <div className="p-4 border-b border-border bg-neutral-50/50 dark:bg-neutral-900/50 flex items-center justify-between">
          <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Live Conversion Stream</span>
          <span className="text-xs text-neutral-400 font-mono">Meta Graph v20.0</span>
        </div>

        <div className="divide-y divide-border overflow-x-auto">
          {events.map((evt) => (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-bold">{evt.eventName}</span>
                  <span className="text-xs font-mono text-neutral-400">({evt.id})</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      evt.source.includes("Hybrid")
                        ? "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-400"
                        : "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400"
                    }`}
                  >
                    {evt.source}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {evt.matchedFields.map((field) => (
                    <span
                      key={field}
                      className="text-[10px] font-mono px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 rounded border border-border"
                    >
                      {field}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="text-xs font-bold font-mono">
                    {evt.value > 0 ? `$${evt.value.toFixed(2)} ${evt.currency}` : "No Value"}
                  </div>
                  <div className="text-[11px] text-neutral-400">{evt.timestamp}</div>
                </div>

                {/* EMQ Rating Pill */}
                <div className="flex flex-col items-end w-20">
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-md font-mono ${
                      evt.emqScore >= 8.0
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                        : evt.emqScore >= 6.0
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400"
                        : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400"
                    }`}
                  >
                    {evt.emqScore} / 10
                  </span>
                  <span className="text-[9px] text-neutral-400 mt-0.5">EMQ Rating</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
