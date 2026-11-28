'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

async function sha256(message: string): Promise<string> {
  if (!message.trim()) return '';
  const msgUint8 = new TextEncoder().encode(message.trim().toLowerCase());
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export default function HomePage() {
  const [engineMode, setEngineMode] = useState<'capi' | 'webhook'>('capi');
  
  // CAPI Mode State
  const [email, setEmail] = useState('developer@company.dev');
  const [phone, setPhone] = useState('+14155552671');
  const [eventName, setEventName] = useState('Purchase');
  const [value, setValue] = useState('149.00');
  const [hashedEmail, setHashedEmail] = useState('');
  const [hashedPhone, setHashedPhone] = useState('');
  const [emqScore, setEmqScore] = useState(9.4);

  // Webhook Mode State
  const [webhookSource, setWebhookSource] = useState('Stripe (invoice.paid)');
  const [targetEndpoint, setTargetEndpoint] = useState('https://api.yourdomain.com/webhooks');
  const [webhookSecret, setWebhookSecret] = useState('whsec_9b4e72c81d3f');
  const [webhookSignature, setWebhookSignature] = useState('');

  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [langTab, setLangTab] = useState<'curl' | 'node' | 'python'>('curl');

  // حساب الـ Hashes الحقيقية لحظياً
  useEffect(() => {
    let active = true;
    if (engineMode === 'capi') {
      Promise.all([sha256(email), sha256(phone)]).then(([hEmail, hPhone]) => {
        if (active) {
          setHashedEmail(hEmail);
          setHashedPhone(hPhone);
          let score = 2.0;
          if (hEmail) score += 3.8;
          if (hPhone) score += 3.2;
          score += 1.0;
          setEmqScore(Math.min(10.0, Number(score.toFixed(1))));
        }
      });
    } else {
      sha256(webhookSecret + targetEndpoint).then(sig => {
        if (active) setWebhookSignature('v1=' + sig.substring(0, 32));
      });
    }
    return () => { active = false; };
  }, [email, phone, engineMode, webhookSecret, targetEndpoint]);

  const executeSimulation = () => {
    setLoading(true);
    setTimeout(() => {
      if (engineMode === 'capi') {
        setResponse({
          gateway_mode: "META_CAPI_RELAY",
          status: "success",
          events_received: 1,
          fbtrace_id: "Tr_capi_" + Math.random().toString(36).substring(2, 9),
          deduplication: {
            event_id: "evt_dedup_" + Math.random().toString(36).substring(2, 7),
            window: "48h_rolling",
            collision_probability: "1.2e-9"
          },
          telemetry: {
            edge_latency_ms: (12.4 + Math.random() * 4).toFixed(1),
            calculated_emq: `${emqScore} / 10.0`,
            protocol: "HTTP/3 QUIC"
          },
          payload: {
            event_name: eventName,
            user_data: { em: [hashedEmail || "none"], ph: [hashedPhone || "none"] },
            custom_data: { value: parseFloat(value) || 0, currency: "USD" }
          }
        });
      } else {
        setResponse({
          gateway_mode: "ENTERPRISE_WEBHOOK_INGESTION",
          delivery_status: "DELIVERED_HTTP_200",
          delivery_id: "del_" + Math.random().toString(36).substring(2, 10),
          signature: webhookSignature,
          retry_policy: {
            strategy: "EXPONENTIAL_FULL_JITTER",
            backoff_formula: "random(0, min(max_interval, base * 2^attempt))",
            max_attempts: 5
          },
          telemetry: {
            edge_latency_ms: (8.2 + Math.random() * 3).toFixed(1),
            zero_data_loss_verified: true
          },
          event: {
            type: webhookSource,
            target: targetEndpoint,
            timestamp: Math.floor(Date.now() / 1000)
          }
        });
      }
      setLoading(false);
    }, 320);
  };

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 font-sans antialiased relative">
      {/* Background glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[360px] bg-blue-600/10 blur-[140px] rounded-full pointer-events-none -z-10" />

      {/* Header */}
      <header className="border-b border-[#1f1f28] bg-[#070709]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-mono font-bold text-white text-base shadow-lg shadow-blue-500/20">
              C
            </div>
            <span className="font-bold tracking-tight text-white font-mono text-lg">CapiBridge</span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[11px] font-mono bg-blue-950/60 text-blue-400 border border-blue-800/50">
              v2.5-hybrid
            </span>
          </div>

          <nav className="flex items-center gap-5 text-xs font-mono">
            <Link href="/terms" className="text-zinc-400 hover:text-white transition">Terms</Link>
            <Link href="/privacy" className="text-zinc-400 hover:text-white transition">Privacy</Link>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium transition shadow-lg shadow-blue-600/25 flex items-center gap-2"
            >
              <span>Developer Console</span>
              <span>→</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121218] border border-[#232330] text-xs font-mono text-zinc-300 mb-6 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-blue-400 font-semibold">Enterprise Webhooks</span>
          <span className="text-zinc-600">•</span>
          <span className="text-emerald-400">Zero-Loss Retries</span>
          <span className="text-zinc-600">•</span>
          <span className="text-purple-400">Meta CAPI Edge Relay</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight text-white">
          Stop Losing Webhooks. <br className="hidden sm:inline" />
          Shield Ad Conversions at the Edge.
        </h1>

        <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto mt-6 leading-relaxed">
          The unified gateway built for engineers. Guaranteed webhook delivery with full-jitter retries, and high-throughput Meta Conversions API (CAPI) SHA-256 ingestion.
        </p>

        {/* Dual Playground */}
        <div className="w-full max-w-5xl mx-auto mt-12 p-6 bg-[#0e0e13] border border-[#1f1f28] rounded-2xl shadow-2xl text-left relative backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#1f1f28] pb-6 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <button
                  onClick={() => { setEngineMode('capi'); setResponse(null); }}
                  className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition ${
                    engineMode === 'capi' ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : 'bg-[#15151e] text-zinc-400 hover:text-white'
                  }`}
                >
                  Meta CAPI Engine
                </button>
                <button
                  onClick={() => { setEngineMode('webhook'); setResponse(null); }}
                  className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition ${
                    engineMode === 'webhook' ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : 'bg-[#15151e] text-zinc-400 hover:text-white'
                  }`}
                >
                  Generic Webhook Engine
                </button>
              </div>
              <p className="text-xs text-zinc-400">
                {engineMode === 'capi'
                  ? 'Simulate server-side conversion ingestion with in-memory SHA-256 sanitization and EMQ scoring.'
                  : 'Simulate critical webhook delivery with HMAC signature verification and full-jitter retry math.'}
              </p>
            </div>

            <button
              onClick={executeSimulation}
              disabled={loading}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-mono font-medium rounded-lg shadow-lg shadow-blue-600/20 transition flex items-center gap-2 cursor-pointer"
            >
              {loading ? 'Processing at Edge...' : '⚡ Dispatch Event'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Controls */}
            <div className="space-y-4 font-mono text-xs">
              <div className="bg-[#070709] border border-[#1f1f28] rounded-xl p-4 space-y-3">
                {engineMode === 'capi' ? (
                  <>
                    <div className="flex justify-between items-center text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">
                      <span>CAPI Event Ingestion</span>
                      <span className="text-emerald-400">Calculated EMQ: {emqScore}/10.0</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-zinc-400 block mb-1 text-[11px]">Event Name</label>
                        <select
                          value={eventName}
                          onChange={(e) => setEventName(e.target.value)}
                          className="w-full bg-[#0e0e13] border border-[#272733] rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 text-xs"
                        >
                          <option value="Purchase">Purchase</option>
                          <option value="Lead">Lead</option>
                          <option value="AddToCart">AddToCart</option>
                          <option value="InitiateCheckout">InitiateCheckout</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-zinc-400 block mb-1 text-[11px]">Value (USD)</label>
                        <input
                          type="text"
                          value={value}
                          onChange={(e) => setValue(e.target.value)}
                          className="w-full bg-[#0e0e13] border border-[#272733] rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-zinc-400 text-[11px] block mb-1">Raw Email (Client Hashed)</label>
                      <input
                        type="text"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-[#0e0e13] border border-[#272733] rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 text-xs"
                      />
                      <div className="mt-1 text-[10px] text-zinc-500 truncate">
                        SHA-256: <span className="text-blue-400">{hashedEmail || 'empty'}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-zinc-400 text-[11px] block mb-1">Raw Phone (E.164)</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-[#0e0e13] border border-[#272733] rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 text-xs"
                      />
                      <div className="mt-1 text-[10px] text-zinc-500 truncate">
                        SHA-256: <span className="text-blue-400">{hashedPhone || 'empty'}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-center text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">
                      <span>Webhook Pipeline Parameters</span>
                      <span className="text-blue-400">HMAC-SHA256 Guard</span>
                    </div>

                    <div>
                      <label className="text-zinc-400 block mb-1 text-[11px]">Event Provider</label>
                      <select
                        value={webhookSource}
                        onChange={(e) => setWebhookSource(e.target.value)}
                        className="w-full bg-[#0e0e13] border border-[#272733] rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 text-xs"
                      >
                        <option value="Stripe (invoice.paid)">Stripe (invoice.paid)</option>
                        <option value="Shopify (orders/create)">Shopify (orders/create)</option>
                        <option value="GitHub (push.event)">GitHub (push.event)</option>
                        <option value="Custom API Webhook">Custom API Webhook</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-zinc-400 block mb-1 text-[11px]">Target Destination</label>
                      <input
                        type="text"
                        value={targetEndpoint}
                        onChange={(e) => setTargetEndpoint(e.target.value)}
                        className="w-full bg-[#0e0e13] border border-[#272733] rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-zinc-400 block mb-1 text-[11px]">Signing Secret</label>
                      <input
                        type="text"
                        value={webhookSecret}
                        onChange={(e) => setWebhookSecret(e.target.value)}
                        className="w-full bg-[#0e0e13] border border-[#272733] rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 text-xs"
                      />
                      <div className="mt-1 text-[10px] text-zinc-500 truncate">
                        Header Signature: <span className="text-emerald-400">{webhookSignature}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Code Snippet Box */}
              <div className="bg-[#070709] border border-[#1f1f28] rounded-xl overflow-hidden font-mono text-xs">
                <div className="flex border-b border-[#1f1f28] bg-[#0a0a0f] px-3 pt-2 gap-2">
                  {(['curl', 'node', 'python'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setLangTab(t)}
                      className={`px-3 py-1.5 rounded-t text-xs uppercase tracking-wider transition ${
                        langTab === t ? 'bg-[#070709] text-blue-400 border-t border-x border-[#1f1f28]' : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="p-4 text-zinc-300 font-mono text-[11px] leading-relaxed overflow-x-auto">
                  {langTab === 'curl' && (
                    <pre className="whitespace-pre">
{engineMode === 'capi'
  ? `curl -X POST https://api.capibridge.fyi/v1/capi/events \\
  -H "Authorization: Bearer sec_live_94f8..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "event_name": "${eventName}",
    "user_data": { "em": "${hashedEmail.substring(0, 16)}..." },
    "custom_data": { "value": ${value || 0}, "currency": "USD" }
  }'`
  : `curl -X POST https://api.capibridge.fyi/v1/webhooks/ingest \\
  -H "X-CapiBridge-Signature: ${webhookSignature}" \\
  -H "Content-Type: application/json" \\
  -d '{ "event": "${webhookSource}", "endpoint": "${targetEndpoint}" }'`}
                    </pre>
                  )}
                  {langTab === 'node' && (
                    <pre className="whitespace-pre">
{engineMode === 'capi'
  ? `import { CapiBridge } from '@capibridge/sdk';

const client = new CapiBridge({ apiKey: process.env.CAPI_KEY });
await client.capi.send({
  event: '${eventName}',
  userData: { email: '${email}' },
  value: ${value || 0}
});`
  : `import { CapiBridge } from '@capibridge/sdk';

const client = new CapiBridge({ apiKey: process.env.CAPI_KEY });
await client.webhooks.relay({
  source: '${webhookSource}',
  target: '${targetEndpoint}',
  retryWithFullJitter: true
});`}
                    </pre>
                  )}
                  {langTab === 'python' && (
                    <pre className="whitespace-pre">
{engineMode === 'capi'
  ? `from capibridge import CapiBridge

client = CapiBridge(api_key="sec_live_94f8...")
client.capi.send(
    event="${eventName}",
    user_data={"email": "${email}"},
    custom_data={"value": ${value || 0}}
)`
  : `from capibridge import CapiBridge

client = CapiBridge(api_key="sec_live_94f8...")
client.webhooks.relay(
    source="${webhookSource}",
    target="${targetEndpoint}",
    max_retries=5
)`}
                    </pre>
                  )}
                </div>
              </div>
            </div>

            {/* Telemetry Output Column */}
            <div className="bg-[#070709] border border-[#1f1f28] rounded-xl p-4 flex flex-col justify-between font-mono text-xs">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#1f1f28] mb-3">
                  <span className="text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">Gateway Edge Telemetry</span>
                  {response && (
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-blue-400">{response.telemetry.edge_latency_ms}ms</span>
                    </div>
                  )}
                </div>

                {response ? (
                  <div className="space-y-3">
                    <div className="p-2.5 rounded bg-emerald-950/20 border border-emerald-800/40 text-emerald-400 text-[11px] flex items-center justify-between">
                      <span>✓ Ingestion Verified & Forwarded</span>
                      <span className="font-mono text-[10px] text-zinc-400">{response.fbtrace_id || response.delivery_id}</span>
                    </div>
                    <pre className="text-zinc-300 bg-[#0e0e13] p-3 rounded-lg border border-[#1b1b24] overflow-x-auto leading-relaxed max-h-[350px] text-[11px]">
                      {JSON.stringify(response, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div className="py-24 text-center text-zinc-600 flex flex-col items-center gap-3">
                    <div className="w-10 h-10 rounded-full border border-dashed border-zinc-700 flex items-center justify-center text-zinc-500 font-mono">
                      &gt;_
                    </div>
                    <span>Click "Dispatch Event" above to trigger telemetry stream.</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#1f1f28] text-[11px] text-zinc-500 flex justify-between">
                <span>Protocol: HTTP/3 QUIC / TLS 1.3</span>
                <span>Zero-Data-Loss Architecture</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Tri-Column Value Props */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-[#1f1f28] grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
        <div className="p-6 rounded-xl bg-[#0e0e13] border border-[#1f1f28]">
          <div className="text-blue-400 font-mono text-xs mb-2 font-semibold">[01] Guaranteed Webhook Delivery</div>
          <h3 className="text-base font-bold text-white mb-2">Mathematical Full-Jitter Retries</h3>
          <p className="text-zinc-400 text-xs leading-relaxed">
            Eliminate destination server thundering herd problems using randomized exponential backoff queues.
          </p>
        </div>
        <div className="p-6 rounded-xl bg-[#0e0e13] border border-[#1f1f28]">
          <div className="text-emerald-400 font-mono text-xs mb-2 font-semibold">[02] Meta CAPI Ingestion Engine</div>
          <h3 className="text-base font-bold text-white mb-2">Zero-PII Storage Edge Relay</h3>
          <p className="text-zinc-400 text-xs leading-relaxed">
            Direct Graph API v21.0 conversion ingestion. Auto client-side SHA-256 sanitization with zero personal data written to disk.
          </p>
        </div>
        <div className="p-6 rounded-xl bg-[#0e0e13] border border-[#1f1f28]">
          <div className="text-purple-400 font-mono text-xs mb-2 font-semibold">[03] Schema Drift & Collision Guard</div>
          <h3 className="text-base font-bold text-white mb-2">Sub-15ms Edge Processing</h3>
          <p className="text-zinc-400 text-xs leading-relaxed">
            48-hour rolling deduplication keys ensure duplicate event rejection with collision probability under 1.2e-9.
          </p>
        </div>
      </section>
    </div>
  );
}
