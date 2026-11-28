"use client";

import React, { useState } from "react";
import { Webhook, Plus, CheckCircle2, XCircle, Send } from "lucide-react";
import { motion } from "framer-motion";

interface Endpoint {
  id: string;
  url: string;
  events: string[];
  status: "active" | "failing";
}

export function WebhooksView() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([
    {
      id: "1",
      url: "https://api.domain.com/v1/webhook",
      events: ["user.created", "payment.succeeded"],
      status: "active",
    },
  ]);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Webhooks</h1>
          <p className="text-sm text-neutral-500 mt-1">Configure endpoints to receive automated events in real time.</p>
        </div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium shadow-sm hover:opacity-95 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Endpoint
        </motion.button>
      </div>

      <div className="grid gap-4">
        {endpoints.map((ep) => (
          <div
            key={ep.id}
            className="p-5 border border-border rounded-xl bg-card shadow-sm flex items-center justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-semibold">{ep.url}</span>
                {ep.status === "active" ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 px-2 py-0.5 rounded-full border border-red-200 dark:border-red-900">
                    <XCircle className="w-3 h-3" /> Failing
                  </span>
                )}
              </div>
              <div className="flex gap-1 mt-2">
                {ep.events.map((ev) => (
                  <span key={ev} className="text-xs font-mono bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded text-neutral-600 dark:text-neutral-400">
                    {ev}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                <Send className="w-3 h-3" />
                Test Event
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
