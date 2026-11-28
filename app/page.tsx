"use client";

import React, { useState, useEffect } from "react";

async function sha256(str: string): Promise<string> {
  if (!str.trim()) return "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str.trim().toLowerCase()));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export default function Home() {
  const [engine, setEngine] = useState<"capi" | "webhook">("capi");
  const [email, setEmail] = useState("developer@company.dev");
  const [phone, setPhone] = useState("+14155552671");
  const [hashedEmail, setHashedEmail] = useState("");
  const [hashedPhone, setHashedPhone] = useState("");
  const [emqScore, setEmqScore] = useState(9.4);
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([sha256(email), sha256(phone)]).then(([hE, hP]) => {
      if (active) {
        setHashedEmail(hE);
        setHashedPhone(hP);
        let score = 2.0;
        if (hE) score += 4.0;
        if (hP) score += 3.4;
        setEmqScore(Math.min(10.0, Number(score.toFixed(1))));
      }
    });
    return () => { active = false; };
  }, [email, phone]);

  const runSimulation = () => {
    setLoading(true);
    setTimeout(() => {
      if (engine === "capi") {
        setResponse({
          gateway: "META_CAPI_RELAY",
          status: "SUCCESS_200",
          fbtrace_id: "Tr_capi_" + Math.random().toString(36).substring(2, 9),
          emq_score: `${emqScore} / 10.0`,
          payload: { em: hashedEmail, ph: hashedPhone, event: "Purchase", value: 149.0 }
        });
      } else {
        setResponse({
          gateway: "WEBHOOK_INGESTION",
          delivery_status: "DELIVERED_HTTP_200",
          retry_policy: "EXPONENTIAL_FULL_JITTER",
          hmac_sha256: "v1=" + Math.random().toString(36).substring(2, 15)
        });
      }
      setLoading(false);
    }, 300);
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">CapiBridge Gateway</h1>
        <p className="text-zinc-400 mt-2">Enterprise Webhook Delivery & Meta Conversions API (CAPI)</p>
      </div>

      <div className="bg-[#0e0e13] border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => { setEngine("capi"); setResponse(null); }}
            className={`px-4 py-2 rounded text-xs font-mono font-semibold transition ${engine === "capi" ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"}`}
          >
            Meta CAPI Engine
          </button>
          <button
            onClick={() => { setEngine("webhook"); setResponse(null); }}
            className={`px-4 py-2 rounded text-xs font-mono font-semibold transition ${engine === "webhook" ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"}`}
          >
            Webhook Engine
          </button>
        </div>

        {engine === "capi" ? (
          <div className="space-y-4 font-mono text-xs mb-6">
            <div>
              <label className="block text-zinc-400 mb-1">Email (SHA-256 Client Side)</label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#16161f] border border-zinc-700 rounded p-2.5 text-zinc-100"
              />
              <p className="text-[11px] text-zinc-500 mt-1 truncate">Hash: <span className="text-blue-400">{hashedEmail}</span></p>
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Phone Number (E.164)</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#16161f] border border-zinc-700 rounded p-2.5 text-zinc-100"
              />
              <p className="text-[11px] text-zinc-500 mt-1 truncate">Hash: <span className="text-blue-400">{hashedPhone}</span></p>
            </div>
            <div className="text-emerald-400 font-bold">Estimated Match Quality (EMQ): {emqScore} / 10.0</div>
          </div>
        ) : (
          <div className="space-y-3 font-mono text-xs mb-6">
            <p className="text-zinc-300">Mode: <strong>HMAC Signature Verification & Zero-Loss Retries</strong></p>
            <p className="text-zinc-500">Backoff Strategy: Full-Jitter Exponential</p>
          </div>
        )}

        <button
          onClick={runSimulation}
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold rounded-lg transition"
        >
          {loading ? "Processing..." : "⚡ Dispatch Event"}
        </button>

        {response && (
          <pre className="mt-6 p-4 bg-[#050507] border border-zinc-800 rounded-lg text-emerald-400 font-mono text-xs overflow-x-auto">
            {JSON.stringify(response, null, 2)}
          </pre>
        )}
      </div>
    </main>
  );
}
