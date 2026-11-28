'use client';

import React, { useState } from 'react';

export function InteractivePlayground() {
  const [email, setEmail] = useState('alex.turner@company.dev');
  const [phone, setPhone] = useState('+14155552671');
  const [eventName, setEventName] = useState('Purchase');
  const [value, setValue] = useState('149.00');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [langTab, setLangTab] = useState<'curl' | 'node' | 'python'>('curl');

  const executeSimulation = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_name: eventName,
          event_id: 'evt_' + Math.random().toString(36).substring(7),
          user_data: { em: email, ph: phone, client_ip_address: '203.0.113.195' },
          custom_data: { currency: 'USD', value: Number(value) }
        }),
      });
      const data = await res.json();
      setResponse(data);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const codeSnippets = {
    curl: curl -X POST https://api.capibridge.com/v1/events \\
  -H "Authorization: Bearer sec_live_94f8..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "event_name": "",
    "user_data": { "em": "", "ph": "" },
    "custom_data": { "value": , "currency": "USD" }
  }',
    node: import { CapiBridge } from '@capibridge/sdk';

const capi = new CapiBridge({ apiKey: process.env.CAPI_KEY });

await capi.events.send({
  event: '',
  userData: { email: '', phone: '' },
  value: ,
  currency: 'USD'
});,
    python: rom capibridge import CapiBridge

client = CapiBridge(api_key="sec_live_94f8...")

response = client.events.send(
    event="",
    user_data={"email": "", "phone": ""},
    custom_data={"value": , "currency": "USD"}
)
  };

  return (
    <div className="w-full max-w-6xl mx-auto my-12 p-6 bg-[#121215] border border-zinc-800 rounded-2xl shadow-2xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-800 pb-6 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-mono text-blue-400 mb-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            Interactive Edge Playground
          </div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white">
            Test Real-time Ingestion & SHA-256 Hashing
          </h2>
          <p className="text-sm text-zinc-400">
            No signup required. Inspect headers, payload transformation, and simulated Meta CAPI response.
          </p>
        </div>
        <button
          onClick={executeSimulation}
          disabled={loading}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-mono font-medium rounded-lg shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
        >
          {loading ? 'Processing...' : '⚡ Send Test Payload'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* اليسار: محرر المدخلات والأكواد */}
        <div className="space-y-4">
          <div className="bg-[#09090b] border border-zinc-800/80 rounded-xl p-4 space-y-3 font-mono text-xs">
            <div className="text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">Event Parameters</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-zinc-400 block mb-1">Event Name</label>
                <select
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Purchase">Purchase</option>
                  <option value="Lead">Lead</option>
                  <option value="AddToCart">AddToCart</option>
                  <option value="CompleteRegistration">CompleteRegistration</option>
                </select>
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Value (USD)</label>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Raw User Email (Auto-Hashed to SHA-256)</label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Raw Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* تبويبات الأكواد */}
          <div className="bg-[#09090b] border border-zinc-800/80 rounded-xl overflow-hidden font-mono text-xs">
            <div className="flex border-b border-zinc-800 bg-zinc-950 px-2 pt-2 gap-1">
              {(['curl', 'node', 'python'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setLangTab(tab)}
                  className={px-3 py-1.5 rounded-t text-xs uppercase tracking-wider transition }
                >
                  {tab}
                </button>
              ))}
            </div>
            <pre className="p-4 overflow-x-auto text-zinc-300 whitespace-pre leading-relaxed">
              {codeSnippets[langTab]}
            </pre>
          </div>
        </div>

        {/* اليمين: المخرجات والاستجابة */}
        <div className="bg-[#09090b] border border-zinc-800/80 rounded-xl p-4 flex flex-col justify-between font-mono text-xs">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-3">
              <span className="text-zinc-400 uppercase tracking-wider font-semibold text-[10px]">Ingestion Telemetry</span>
              {response && (
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-emerald-400">EMQ: {response.emq_score}/10</span>
                  <span className="text-blue-400">{response.latency_ms}ms</span>
                </div>
              )}
            </div>

            {response ? (
              <pre className="text-emerald-400 overflow-x-auto leading-relaxed max-h-[380px]">
                {JSON.stringify(response, null, 2)}
              </pre>
            ) : (
              <div className="py-24 text-center text-zinc-600">
                Click &quot;Send Test Payload&quot; to view real-time payload transformation, hashing, and trace telemetry.
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex justify-between">
            <span>Protocol: HTTP/2 TLS 1.3</span>
            <span>Meta Graph API v21.0 Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
