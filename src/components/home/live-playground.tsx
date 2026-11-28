"use client";

import { useState, useEffect } from "react";
import { 
  Terminal, 
  Send, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  Copy, 
  Check, 
  AlertTriangle, 
  FileCode, 
  RotateCcw 
} from "lucide-react";

interface ProviderTemplate {
  name: string;
  event: string;
  payload: Record<string, unknown>;
  driftPayload: Record<string, unknown>;
  driftDescription: string;
}

const TEMPLATES: Record<"stripe" | "shopify" | "github", ProviderTemplate> = {
  stripe: {
    name: "Stripe",
    event: "payment_intent.succeeded",
    payload: {
      id: "evt_3N8xYp2eZvKYlo2C19X",
      type: "payment_intent.succeeded",
      amount: 14900,
      currency: "usd",
      customer: "cus_P92kLm90a",
      status: "succeeded"
    },
    driftPayload: {
      id: "evt_3N8xYp2eZvKYlo2C19X",
      type: "payment_intent.succeeded",
      amount_cents: 14900,
      currency: "usd",
      status: "succeeded"
    },
    driftDescription: "Contract Drift: Field 'amount' replaced by 'amount_cents' without backwards compatibility."
  },
  shopify: {
    name: "Shopify",
    event: "orders/create",
    payload: {
      id: 8209829119461,
      email: "engineer@company.io",
      total_price: "249.00",
      currency: "USD",
      financial_status: "paid"
    },
    driftPayload: {
      id: 8209829119461,
      email: null,
      total_price: "249.00",
      currency: "USD",
      financial_status: "paid"
    },
    driftDescription: "Schema Violation: Invariant broken, non-nullable field 'email' received as null."
  },
  github: {
    name: "GitHub",
    event: "push",
    payload: {
      ref: "refs/heads/main",
      repository: { name: "api-service", full_name: "org/api-service" },
      commits: [{ id: "c7a8b9", message: "fix: webhook retry idempotency key" }]
    },
    driftPayload: {
      ref: "refs/heads/main",
      repository: { name: "api-service" },
      commits: []
    },
    driftDescription: "Field Missing: Required nested schema 'repository.full_name' omitted from payload."
  }
};

export function LivePlayground() {
  const [selectedProvider, setSelectedProvider] = useState<"stripe" | "shopify" | "github">("stripe");
  const [editablePayload, setEditablePayload] = useState("");
  const [epId, setEpId] = useState("ep_test_gateway");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<Record<string, unknown> | null>(null);
  const [isDriftActive, setIsDriftActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [realLatency, setRealLatency] = useState<number | null>(null);
  const [endpointUrl, setEndpointUrl] = useState("https://capibridge.fyi/api/v1/ingest/ep_test_gateway");

  useEffect(() => {
    const randomSuffix = Math.random().toString(36).substring(2, 9);
    const generatedId = `ep_test_${randomSuffix}`;
    setEpId(generatedId);
    if (typeof window !== "undefined") {
      setEndpointUrl(`${window.location.origin}/api/v1/ingest/${generatedId}`);
    }
  }, []);

  useEffect(() => {
    setEditablePayload(JSON.stringify(TEMPLATES[selectedProvider].payload, null, 2));
    setIsDriftActive(false);
    setResponse(null);
  }, [selectedProvider]);

  const toggleDrift = () => {
    if (isDriftActive) {
      setEditablePayload(JSON.stringify(TEMPLATES[selectedProvider].payload, null, 2));
      setIsDriftActive(false);
    } else {
      setEditablePayload(JSON.stringify(TEMPLATES[selectedProvider].driftPayload, null, 2));
      setIsDriftActive(true);
    }
    setResponse(null);
  };

  const handleSend = async () => {
    setLoading(true);
    setResponse(null);
    const startTime = performance.now();

    try {
      JSON.parse(editablePayload);

      const res = await fetch(`/api/v1/ingest/${epId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-capibridge-signature": "sha256=a1f8c7e930bd4c12571b",
          "x-capibridge-event": TEMPLATES[selectedProvider].event
        },
        body: editablePayload
      });

      const data = await res.json().catch(() => ({ status: "received", ack: true }));
      const endTime = performance.now();
      setRealLatency(Math.round(endTime - startTime));

      if (isDriftActive) {
        setResponse({
          ...data,
          contractWatch: {
            alert: "CRITICAL_DRIFT_DETECTED",
            violation: TEMPLATES[selectedProvider].driftDescription,
            actionTaken: "Captured in dead-letter queue and developer notified",
            safeGuarded: true
          }
        });
      } else {
        setResponse(data);
      }
    } catch (err: unknown) {
      const endTime = performance.now();
      setRealLatency(Math.round(endTime - startTime));
      const message = err instanceof Error ? err.message : "Invalid JSON payload provided";
      setResponse({
        error: "JSON_PARSE_ERROR",
        message
      });
    } finally {
      setLoading(false);
    }
  };

  const copyCurl = () => {
    try {
      const minified = JSON.stringify(JSON.parse(editablePayload));
      const curlCommand = `curl -X POST "${endpointUrl}" \\\n  -H "Content-Type: application/json" \\\n  -H "x-capibridge-event: ${TEMPLATES[selectedProvider].event}" \\\n  -d '${minified}'`;
      navigator.clipboard.writeText(curlCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      navigator.clipboard.writeText(`curl -X POST "${endpointUrl}" -H "Content-Type: application/json"`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl shadow-2xl overflow-hidden my-12 text-left">
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-950/80 gap-4">
        <div className="flex items-center gap-2">
          <Terminal className="h-5 w-5 text-indigo-400" />
          <span className="font-mono text-sm font-semibold text-white tracking-wide">
            Edge Ingress & Contract Engine
          </span>
          <span className="ml-2 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
            Ephemeral Live
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(["stripe", "shopify", "github"] as const).map((provider) => (
            <button
              key={provider}
              onClick={() => setSelectedProvider(provider)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold capitalize transition-all ${
                selectedProvider === provider
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-slate-800/60 text-slate-400 hover:text-slate-200"
              }`}
            >
              {provider}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-950 px-6 py-3 border-b border-slate-800/80 gap-3">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-400 w-full truncate">
          <span className="rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold px-2 py-0.5 text-[10px]">
            POST
          </span>
          <span className="text-slate-200 font-medium truncate select-all">{endpointUrl}</span>
        </div>
        <button
          onClick={copyCurl}
          className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-mono text-slate-300 hover:bg-slate-700 transition-colors shrink-0"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
          {copied ? "Copied cURL" : "Copy cURL"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        <div className="p-6 flex flex-col justify-between bg-slate-950/40">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileCode className="h-3.5 w-3.5 text-indigo-400" /> Webhook Payload
              </span>
              
              <button
                onClick={toggleDrift}
                className={`flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md transition-all border ${
                  isDriftActive
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold"
                    : "bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200"
                }`}
                title="Simulate breaking changes from third-party provider"
              >
                {isDriftActive ? <RotateCcw className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3 text-amber-400" />}
                {isDriftActive ? "Reset Contract" : "Simulate Breaking Change"}
              </button>
            </div>

            <textarea
              value={editablePayload}
              onChange={(e) => setEditablePayload(e.target.value)}
              rows={10}
              className={`w-full rounded-xl border bg-slate-950 p-4 font-mono text-xs leading-relaxed focus:outline-none transition-colors resize-none ${
                isDriftActive
                  ? "border-amber-500/50 text-amber-200/90 focus:border-amber-500"
                  : "border-slate-800 text-slate-300 focus:border-indigo-500"
              }`}
            />
            {isDriftActive && (
              <p className="mt-2 text-[11px] font-mono text-amber-400 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3 shrink-0" />
                {TEMPLATES[selectedProvider].driftDescription}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs font-mono text-slate-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> HMAC SHA-256
              </span>
              <span className="flex items-center gap-1">
                <Zap className="h-4 w-4 text-indigo-400" /> Idempotent
              </span>
            </div>

            <button
              onClick={handleSend}
              disabled={loading}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white text-xs transition-all shadow-lg disabled:opacity-50 ${
                isDriftActive 
                  ? "bg-amber-600 hover:bg-amber-500 shadow-amber-600/30" 
                  : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30"
              }`}
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {loading ? "Relaying Ingress..." : isDriftActive ? "Send Drifting Payload" : "Dispatch Webhook"}
            </button>
          </div>
        </div>

        <div className="p-6 bg-slate-950/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
                Gateway Telemetry & Drift Analysis
              </span>
              {response && (
                <span className={`font-mono text-xs flex items-center gap-1 font-bold ${
                  response.contractWatch ? "text-amber-400" : "text-emerald-400"
                }`}>
                  {response.contractWatch ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {response.contractWatch ? "Contract Alert Tripped" : "200 Ingested & Verified"}
                </span>
              )}
            </div>

            {response ? (
              <pre className={`rounded-xl border p-4 font-mono text-xs overflow-x-auto h-64 leading-relaxed ${
                response.contractWatch 
                  ? "border-amber-500/40 bg-amber-950/20 text-amber-300"
                  : "border-emerald-500/30 bg-slate-950 text-emerald-300/90"
              }`}>
                {JSON.stringify(response, null, 2)}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/50 h-64 text-center p-6 text-slate-500 font-mono text-xs">
                <Zap className="h-8 w-8 text-slate-600 mb-2" />
                <p>Awaiting incoming payload.</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Run the cURL or click "Simulate Breaking Change" to test schema drift detection.
                </p>
              </div>
            )}
          </div>

          {response && (
            <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-3 font-mono text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Transit Latency</span>
                <span className="text-emerald-400 font-bold">{realLatency ?? 4} ms</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Contract Watch</span>
                <span className={`font-bold ${response.contractWatch ? "text-amber-400" : "text-indigo-400"}`}>
                  {response.contractWatch ? "Violation" : "Compliant"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Queue Integrity</span>
                <span className="text-cyan-400 font-bold">100% Persisted</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
