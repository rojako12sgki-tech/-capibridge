"use client";

import React, { useState } from "react";
import { 
  Webhook, 
  RotateCw, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Send, 
  Copy, 
  Check, 
  ExternalLink 
} from "lucide-react";
import { motion } from "framer-motion";

export interface WebhookEventItem {
  id: string;
  eventType: string;
  endpointUrl: string;
  status: "delivered" | "failed";
  httpCode: number;
  attempt: number;
  timestamp: string;
  payload: object;
}

export function WebhooksInspectorView() {
  const [events, setEvents] = useState<WebhookEventItem[]>([
    {
      id: "evt_wh_101",
      eventType: "conversion.purchase",
      endpointUrl: "https://api.crm-connect.io/events/listener",
      status: "delivered",
      httpCode: 200,
      attempt: 1,
      timestamp: "2 mins ago",
      payload: {
        event_id: "evt_wh_101",
        name: "Purchase",
        currency: "USD",
        amount: 249.00,
        customer_email_hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      }
    },
    {
      id: "evt_wh_102",
      eventType: "user.subscription_updated",
      endpointUrl: "https://webhook.site/fallback-alpha",
      status: "failed",
      httpCode: 504,
      attempt: 3,
      timestamp: "14 mins ago",
      payload: {
        event_id: "evt_wh_102",
        name: "SubscriptionRenewal",
        tier: "Enterprise",
        status: "past_due"
      }
    }
  ]);

  const [activeEvent, setActiveEvent] = useState<WebhookEventItem>(events[0]);
  const [replayingId, setReplayingId] = useState<string | null>(null);
  const [replaySuccess, setReplaySuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleReplay = (id: string) => {
    setReplayingId(id);
    setReplaySuccess(false);
    setTimeout(() => {
      setReplayingId(null);
      setReplaySuccess(true);
      setTimeout(() => setReplaySuccess(false), 2500);
    }, 1200);
  };

  const copyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(activeEvent.payload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Webhook Event Stream</h1>
          <p className="text-sm text-neutral-500 mt-1">Real-time webhook dispatching, payload validation, and replay engine.</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Svix Engine Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Events Stream */}
        <div className="lg:col-span-5 border border-border rounded-xl bg-card shadow-xs overflow-hidden">
          <div className="p-3 border-b border-border bg-neutral-50/50 dark:bg-neutral-900/50 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
            Dispatched Events
          </div>
          <div className="divide-y divide-border">
            {events.map((evt) => {
              const isSelected = activeEvent.id === evt.id;
              return (
                <button
                  key={evt.id}
                  onClick={() => setActiveEvent(evt)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected ? "bg-primary/5 dark:bg-primary/10 border-l-4 border-l-primary" : "hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs font-bold text-foreground">{evt.eventType}</span>
                    <span className="text-[10px] text-neutral-400">{evt.timestamp}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500 font-mono">
                    <span className="truncate max-w-[200px]">{evt.endpointUrl}</span>
                    <span
                      className={`font-bold px-1.5 py-0.2 rounded text-[10px] ${
                        evt.status === "delivered"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                          : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400"
                      }`}
                    >
                      {evt.httpCode}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Event Inspector & Replay Action */}
        <div className="lg:col-span-7 border border-border rounded-xl bg-card shadow-xs overflow-hidden">
          <div className="p-4 border-b border-border bg-neutral-50/50 dark:bg-neutral-900/50 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-mono font-bold text-foreground">{activeEvent.id}</span>
              <p className="text-xs text-neutral-400 font-mono truncate max-w-sm">{activeEvent.endpointUrl}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copyPayload}
                className="p-1.5 border border-border rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-colors"
                title="Copy Payload"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => handleReplay(activeEvent.id)}
                disabled={replayingId === activeEvent.id}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold shadow-xs transition-colors ${
                  replaySuccess
                    ? "bg-emerald-600 text-white"
                    : "bg-primary text-primary-foreground hover:opacity-90"
                }`}
              >
                <RotateCw className={`w-3.5 h-3.5 ${replayingId === activeEvent.id ? "animate-spin" : ""}`} />
                <span>{replayingId === activeEvent.id ? "Dispatching..." : replaySuccess ? "Dispatched!" : "Replay Event"}</span>
              </motion.button>
            </div>
          </div>

          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-500 uppercase tracking-wider">Payload Data</span>
              <span className="text-[11px] text-neutral-400 font-mono">Attempt #{activeEvent.attempt}</span>
            </div>
            <pre className="p-3.5 bg-neutral-900 text-neutral-100 dark:bg-neutral-950 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
              {JSON.stringify(activeEvent.payload, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
