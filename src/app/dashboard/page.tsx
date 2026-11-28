'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface PipelineEvent {
  id: string;
  type: string;
  channel: 'WEBHOOK' | 'META_CAPI';
  latency: number;
  scoreOrRetry: string;
  status: string;
}

export default function DashboardPage() {
  const [events, setEvents] = useState<PipelineEvent[]>([
    { id: 'del_94a2b', type: 'Stripe: invoice.paid', channel: 'WEBHOOK', latency: 8.4, scoreOrRetry: 'Attempt 1 (200 OK)', status: 'Delivered' },
    { id: 'evt_7f1c3', type: 'Meta: Purchase', channel: 'META_CAPI', latency: 12.1, scoreOrRetry: 'EMQ: 9.8 / 10', status: 'Relayed' },
    { id: 'del_12e98', type: 'Shopify: orders/create', channel: 'WEBHOOK', latency: 9.6, scoreOrRetry: 'Attempt 1 (200 OK)', status: 'Delivered' },
    { id: 'evt_4d5a1', type: 'Meta: AddToCart', channel: 'META_CAPI', latency: 11.2, scoreOrRetry: 'EMQ: 9.1 / 10', status: 'Relayed' },
  ]);
  const [apiKey] = useState('sec_live_94f8b2c17a994ef0');
  const [copied, setCopied] = useState(false);
  const [isStreaming, setIsStreaming] = useState(true);

  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(() => {
      const isCapi = Math.random() > 0.5;
      const newEvt: PipelineEvent = isCapi ? {
        id: 'evt_' + Math.random().toString(36).substring(2, 7),
        type: Math.random() > 0.5 ? 'Meta: Purchase' : 'Meta: Lead',
        channel: 'META_CAPI',
        latency: Number((10 + Math.random() * 5).toFixed(1)),
        scoreOrRetry: `EMQ: ${(8.9 + Math.random() * 1.1).toFixed(1)} / 10`,
        status: 'Relayed'
      } : {
        id: 'del_' + Math.random().toString(36).substring(2, 7),
        type: Math.random() > 0.5 ? 'Stripe: payment_intent.succeeded' : 'Shopify: fulfillments/create',
        channel: 'WEBHOOK',
        latency: Number((7 + Math.random() * 4).toFixed(1)),
        scoreOrRetry: 'Attempt 1 (200 OK)',
        status: 'Delivered'
      };
      setEvents(prev => [newEvt, ...prev.slice(0, 9)]);
    }, 2500);
    return () => clearInterval(interval);
  }, [isStreaming]);

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 font-sans antialiased">
      <header className="border-b border-[#1f1f28] bg-[#070709]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-mono font-bold text-white text-base">
                C
              </div>
              <span className="font-bold tracking-tight text-white font-mono text-lg">CapiBridge</span>
            </Link>
            <span className="text-zinc-600">/</span>
            <span className="text-sm font-mono text-zinc-300">Unified Developer Console</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs">
            <Link href="/" className="text-zinc-400 hover:text-white transition">← Edge Playground</Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0e0e13] border border-[#1f1f28] p-5 rounded-xl">
            <div className="text-zinc-400 text-xs font-mono uppercase">24h Ingested Volume</div>
            <div className="text-2xl font-bold font-mono text-white mt-2">4,129,580</div>
            <div className="text-xs text-emerald-400 mt-1 font-mono">↑ 18.2% across Webhooks & CAPI</div>
          </div>
          <div className="bg-[#0e0e13] border border-[#1f1f28] p-5 rounded-xl">
            <div className="text-zinc-400 text-xs font-mono uppercase">Webhook Delivery Rate</div>
            <div className="text-2xl font-bold font-mono text-white mt-2">99.998%</div>
            <div className="text-xs text-blue-400 mt-1 font-mono">Full-Jitter Retry Guarantee</div>
          </div>
          <div className="bg-[#0e0e13] border border-[#1f1f28] p-5 rounded-xl">
            <div className="text-zinc-400 text-xs font-mono uppercase">Avg EMQ Score (CAPI)</div>
            <div className="text-2xl font-bold font-mono text-white mt-2">9.5 <span className="text-xs text-zinc-500 font-normal">/ 10</span></div>
            <div className="text-xs text-emerald-400 mt-1 font-mono">Meta Graph v21.0 Ready</div>
          </div>
          <div className="bg-[#0e0e13] border border-[#1f1f28] p-5 rounded-xl">
            <div className="text-zinc-400 text-xs font-mono uppercase">Edge Processing (P99)</div>
            <div className="text-2xl font-bold font-mono text-white mt-2">11.8 ms</div>
            <div className="text-xs text-purple-400 mt-1 font-mono">Global Edge Ingestion</div>
          </div>
        </div>

        {/* API Credentials */}
        <div className="bg-[#0e0e13] border border-[#1f1f28] p-6 rounded-xl space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Universal Ingestion Credentials</h2>
              <p className="text-xs text-zinc-400">Use this secret key to authenticate both inbound Webhook relays and Meta CAPI server-side events.</p>
            </div>
            <button
              onClick={copyKey}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-mono transition"
            >
              {copied ? '✓ Copied!' : 'Copy API Key'}
            </button>
          </div>
          <div className="bg-[#070709] border border-[#1f1f28] p-3 rounded-lg font-mono text-xs flex justify-between items-center">
            <span className="text-zinc-300">{apiKey}</span>
            <span className="text-[10px] text-zinc-500 uppercase">Write-Only Gateway Secret</span>
          </div>
        </div>

        {/* Live Stream Table */}
        <div className="bg-[#0e0e13] border border-[#1f1f28] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#1f1f28] flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-600'}`}></span>
              <span className="text-xs font-mono uppercase font-semibold text-zinc-300">Live Dual Ingestion Telemetry Stream</span>
            </div>
            <button
              onClick={() => setIsStreaming(!isStreaming)}
              className="text-xs font-mono text-zinc-400 hover:text-white px-2.5 py-1 bg-[#15151c] rounded border border-[#232330]"
            >
              {isStreaming ? 'Pause Stream' : 'Resume Stream'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-[#0a0a0f] text-zinc-400 border-b border-[#1f1f28] text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Event ID</th>
                  <th className="py-3 px-4">Pipeline Channel</th>
                  <th className="py-3 px-4">Event Type</th>
                  <th className="py-3 px-4">Telemetry Metric</th>
                  <th className="py-3 px-4">Latency</th>
                  <th className="py-3 px-4">Gateway Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a1a24] text-zinc-300">
                {events.map((evt) => (
                  <tr key={evt.id} className="hover:bg-[#12121a] transition">
                    <td className="py-3 px-4 text-blue-400">{evt.id}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        evt.channel === 'WEBHOOK' ? 'bg-purple-950/60 text-purple-400 border border-purple-800/40' : 'bg-blue-950/60 text-blue-400 border border-blue-800/40'
                      }`}>
                        {evt.channel}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">{evt.type}</td>
                    <td className="py-3 px-4 text-emerald-400">{evt.scoreOrRetry}</td>
                    <td className="py-3 px-4 text-zinc-400">{evt.latency}ms</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                        {evt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
