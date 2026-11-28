"use client";

import React, { useState } from "react";
import { 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  Filter, 
  Code2, 
  ChevronRight, 
  Copy, 
  Check 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface ApiLogEntry {
  id: string;
  method: "POST" | "GET" | "DELETE";
  path: string;
  status: number;
  durationMs: number;
  timestamp: string;
  ip: string;
  requestBody: object;
  responseBody: object;
}

export function ApiLogsView() {
  const [logs] = useState<ApiLogEntry[]>([
    {
      id: "req_901a1",
      method: "POST",
      path: "/v1/conversions/track",
      status: 200,
      durationMs: 42,
      timestamp: "10:14:02.120",
      ip: "198.51.100.24",
      requestBody: { event_name: "Purchase", value: 149.00, currency: "USD", user_data: { em: "h4sh3d_e..." } },
      responseBody: { success: true, event_id: "evt_99812", match_score: 9.2 }
    },
    {
      id: "req_901a2",
      method: "POST",
      path: "/v1/conversions/track",
      status: 429,
      durationMs: 8,
      timestamp: "10:13:58.401",
      ip: "198.51.100.24",
      requestBody: { event_name: "AddToCart", value: 45.00 },
      responseBody: { error: "Rate limit exceeded. Try again in 12s.", code: "RATE_LIMIT_HIT" }
    },
    {
      id: "req_901a3",
      method: "GET",
      path: "/v1/keys/verify",
      status: 200,
      durationMs: 18,
      timestamp: "10:12:11.908",
      ip: "203.0.113.195",
      requestBody: {},
      responseBody: { valid: true, scope: ["read", "write"] }
    },
    {
      id: "req_901a4",
      method: "POST",
      path: "/v1/webhooks/dispatch",
      status: 500,
      durationMs: 512,
      timestamp: "10:09:44.220",
      ip: "198.51.100.80",
      requestBody: { target_url: "https://shop.client.com/hook" },
      responseBody: { error: "Upstream server connection timed out." }
    }
  ]);

  const [selectedLog, setSelectedLog] = useState<ApiLogEntry | null>(logs[0]);
  const [filterStatus, setFilterStatus] = useState<"all" | "success" | "errors">("all");
  const [copied, setCopied] = useState(false);

  const filteredLogs = logs.filter((log) => {
    if (filterStatus === "success") return log.status < 400;
    if (filterStatus === "errors") return log.status >= 400;
    return true;
  });

  const copyToClipboard = (data: object) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">API Request Logs</h1>
          <p className="text-sm text-neutral-500 mt-1">Live inspection stream for inbound API requests, latency, and status codes.</p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-lg border border-border">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
              filterStatus === "all" ? "bg-background text-foreground shadow-2xs" : "text-neutral-500"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterStatus("success")}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
              filterStatus === "success" ? "bg-emerald-600 text-white shadow-2xs" : "text-neutral-500"
            }`}
          >
            2xx OK
          </button>
          <button
            onClick={() => setFilterStatus("errors")}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
              filterStatus === "errors" ? "bg-red-600 text-white shadow-2xs" : "text-neutral-500"
            }`}
          >
            Errors
          </button>
        </div>
      </div>

      {/* Main Split View: Left List / Right JSON Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Logs Table */}
        <div className="lg:col-span-6 border border-border rounded-xl overflow-hidden bg-card shadow-xs">
          <div className="divide-y divide-border">
            {filteredLogs.map((log) => {
              const isSelected = selectedLog?.id === log.id;
              return (
                <button
                  key={log.id}
                  onClick={() => setSelectedLog(log)}
                  className={`w-full text-left p-3.5 flex items-center justify-between text-xs transition-colors ${
                    isSelected
                      ? "bg-primary/5 dark:bg-primary/10 border-l-4 border-l-primary"
                      : "hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] ${
                        log.status < 300
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                          : log.status === 429
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400"
                          : "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400"
                      }`}
                    >
                      {log.status}
                    </span>
                    <span className="font-mono font-bold text-neutral-700 dark:text-neutral-200">{log.method}</span>
                    <span className="font-mono text-neutral-500 truncate max-w-[150px]">{log.path}</span>
                  </div>

                  <div className="flex items-center gap-3 text-neutral-400">
                    <span className="font-mono text-[11px]">{log.durationMs}ms</span>
                    <span className="text-[10px]">{log.timestamp}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right JSON Inspector */}
        <div className="lg:col-span-6 border border-border rounded-xl bg-card shadow-xs overflow-hidden">
          {selectedLog ? (
            <div className="divide-y divide-border">
              <div className="p-4 bg-neutral-50/50 dark:bg-neutral-900/50 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-foreground">{selectedLog.id}</span>
                    <span className="text-xs text-neutral-400">• {selectedLog.ip}</span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5 font-mono">{selectedLog.method} {selectedLog.path}</p>
                </div>
                <button
                  onClick={() => copyToClipboard(selectedLog.responseBody)}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs border border-border rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy Response"}</span>
                </button>
              </div>

              {/* Request Payload */}
              <div className="p-4 space-y-2">
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Request Payload</span>
                <pre className="p-3 bg-neutral-900 text-neutral-100 dark:bg-neutral-950 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
                  {JSON.stringify(selectedLog.requestBody, null, 2)}
                </pre>
              </div>

              {/* Response Payload */}
              <div className="p-4 space-y-2">
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Response Payload</span>
                <pre className="p-3 bg-neutral-900 text-neutral-100 dark:bg-neutral-950 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
                  {JSON.stringify(selectedLog.responseBody, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-neutral-400">Select a log from the left to inspect payloads.</div>
          )}
        </div>
      </div>
    </div>
  );
}
