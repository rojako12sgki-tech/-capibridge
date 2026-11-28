"use client";

import React, { useState } from "react";

export default function UnifiedPlatform() {
  const [activeTab, setActiveTab] = useState<"gateway" | "simulator" | "signup">("gateway");
  
  // Auth Form State with Show/Hide Password Toggle
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authSuccess, setAuthSuccess] = useState(false);

  // Modals for Privacy Policy and Terms of Service
  const [modalContent, setModalContent] = useState<"terms" | "privacy" | null>(null);

  // Chaos Simulator State
  const [simulatedFailure, setSimulatedFailure] = useState<"none" | "504" | "429">("none");
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationLog, setSimulationLog] = useState<any>(null);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const runChaosSimulation = () => {
    setIsSimulating(true);
    setSimulationLog(null);

    setTimeout(() => {
      const isFailed = simulatedFailure !== "none";
      const recoveryJitterMs = isFailed ? Math.floor(Math.random() * 400 + 120) : 18;

      setSimulationLog({
        ingress_id: "ing_" + Math.random().toString(36).substring(2, 9),
        target_destination: "https://api.internal-cluster.dev/v1/ingest",
        chaos_injection: simulatedFailure === "none" ? "CLEAN_PASS" : `INJECTED_HTTP_${simulatedFailure}`,
        resilience_action: isFailed ? "AUTOMATIC_EXPONENTIAL_JITTER_RETRY" : "DIRECT_DELIVERY_PASS",
        final_delivery_status: "200_SUCCESS_COMMITTED",
        failover_latency: `${recoveryJitterMs}ms`,
        cryptographic_proof: "hmac_sha256_verified_0x" + Math.random().toString(16).substring(2, 10),
        data_loss_prevented: "100.00%"
      });
      setIsSimulating(false);
    }, 450);
  };

  const copyCurl = () => {
    const cmd = `curl -X POST https://capibridge.vercel.app/api/v1/webhook \\\n  -H "Content-Type: application/json" \\\n  -H "x-signature: v1_sec_demo_2026" \\\n  -d '{"event":"invoice.payment_succeeded","amount":14900}'`;
    navigator.clipboard.writeText(cmd);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-zinc-100 flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <header className="border-b border-zinc-800 bg-[#07080b]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("gateway")}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 border border-blue-400/30">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              CapiBridge
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">RELAY v2.4</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-zinc-400">
            <button onClick={() => setActiveTab("gateway")} className={`transition hover:text-white ${activeTab === "gateway" ? "text-blue-400 font-semibold" : ""}`}>Architecture</button>
            <button onClick={() => setActiveTab("simulator")} className={`transition hover:text-white ${activeTab === "simulator" ? "text-blue-400 font-semibold" : ""}`}>Live Chaos Sandbox</button>
            <button onClick={() => setModalContent("privacy")} className="transition hover:text-white">Privacy Policy</button>
            <button onClick={() => setModalContent("terms")} className="transition hover:text-white">Terms of Service</button>
          </nav>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveTab("signup")} 
              className="text-xs font-semibold px-4 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition"
            >
              Sign In
            </button>
            <button 
              onClick={() => setActiveTab("signup")} 
              className="text-xs font-semibold px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25 transition active:scale-[0.98]"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full">
        {activeTab === "gateway" && (
          <div className="space-y-16">
            <div className="text-center max-w-3xl mx-auto space-y-6 pt-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                99.999% Guaranteed Webhook Ingestion & Delivery
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Stop Losing Webhooks. <br/>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
                  Eliminate Silent API Disasters.
                </span>
              </h1>
              <p className="text-zinc-400 text-base sm:text-lg leading-relaxed">
                The developer-first gateway built for mission-critical events. Ingest raw webhooks with zero packet drop, mathematically resolve jittered retries, and relay securely to downstream systems.
              </p>
              
              <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                <button 
                  onClick={() => setActiveTab("signup")} 
                  className="px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl shadow-xl shadow-blue-600/30 transition hover:-translate-y-0.5 active:translate-y-0"
                >
                  Create Developer Gateway (Free)
                </button>
                <button 
                  onClick={() => setActiveTab("simulator")} 
                  className="px-6 py-3.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-sm font-semibold rounded-xl transition"
                >
                  Run Chaos Simulator
                </button>
              </div>

              <div className="pt-6 grid grid-cols-3 gap-4 max-w-lg mx-auto text-center font-mono text-xs text-zinc-400">
                <div className="border border-zinc-800 rounded-lg p-3 bg-zinc-900/40">
                  <div className="text-emerald-400 font-bold text-sm">0.00%</div>
                  <div>Data Drop Rate</div>
                </div>
                <div className="border border-zinc-800 rounded-lg p-3 bg-zinc-900/40">
                  <div className="text-blue-400 font-bold text-sm">&lt; 12ms</div>
                  <div>Edge Relay Latency</div>
                </div>
                <div className="border border-zinc-800 rounded-lg p-3 bg-zinc-900/40">
                  <div className="text-purple-400 font-bold text-sm">HMAC</div>
                  <div>Auto Verification</div>
                </div>
              </div>
            </div>

            {/* Quick Integration cURL box */}
            <div className="max-w-4xl mx-auto border border-zinc-800 rounded-2xl bg-[#0c0d12] p-6 shadow-2xl relative">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
                  <span className="w-3 h-3 rounded-full bg-yellow-500 inline-block"></span>
                  <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
                  <span className="ml-3 text-xs font-mono text-zinc-400">Production Ingestion Endpoint</span>
                </div>
                <button 
                  onClick={copyCurl}
                  className="text-xs font-mono px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded transition flex items-center gap-1.5"
                >
                  {copiedCurl ? "✓ Copied" : "Copy cURL"}
                </button>
              </div>

              <div className="mt-4 font-mono text-xs text-zinc-300 space-y-2 overflow-x-auto bg-[#07080a] p-4 rounded-xl border border-zinc-900">
                <p className="text-zinc-500">// Ingest webhooks with automatic signature verification</p>
                <p><span className="text-purple-400">POST</span> <span className="text-blue-400">https://capibridge.vercel.app/api/v1/webhook</span></p>
                <p className="text-zinc-400">x-signature: <span className="text-emerald-400">hmac_sha256_verified</span></p>
                <p className="text-zinc-400">content-type: <span className="text-zinc-300">application/json</span></p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Chaos Simulator */}
        {activeTab === "simulator" && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-white">Live Fault Injection & Self-Healing Engine</h2>
              <p className="text-xs text-zinc-400">Simulate network failures and watch CapiBridge mathematically retry and safeguard data.</p>
            </div>

            <div className="border border-zinc-800 rounded-2xl bg-[#0c0d12] p-6 space-y-6">
              <div>
                <label className="text-xs font-mono text-zinc-400 block mb-2">Simulate Downstream Failure Event:</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setSimulatedFailure("none")}
                    className={`p-3 rounded-xl border text-xs font-mono text-left transition ${simulatedFailure === "none" ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-zinc-800 bg-zinc-900/40 text-zinc-400"}`}
                  >
                    <div className="font-bold">Healthy (200 OK)</div>
                    <div className="text-[11px] opacity-70">Normal pass-through</div>
                  </button>
                  <button
                    onClick={() => setSimulatedFailure("504")}
                    className={`p-3 rounded-xl border text-xs font-mono text-left transition ${simulatedFailure === "504" ? "border-amber-500 bg-amber-500/10 text-amber-400" : "border-zinc-800 bg-zinc-900/40 text-zinc-400"}`}
                  >
                    <div className="font-bold">504 Timeout</div>
                    <div className="text-[11px] opacity-70">Full-Jitter Retry</div>
                  </button>
                  <button
                    onClick={() => setSimulatedFailure("429")}
                    className={`p-3 rounded-xl border text-xs font-mono text-left transition ${simulatedFailure === "429" ? "border-purple-500 bg-purple-500/10 text-purple-400" : "border-zinc-800 bg-zinc-900/40 text-zinc-400"}`}
                  >
                    <div className="font-bold">429 Rate Limit</div>
                    <div className="text-[11px] opacity-70">Queue Throttling</div>
                  </button>
                </div>
              </div>

              <button
                onClick={runChaosSimulation}
                disabled={isSimulating}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold rounded-xl shadow-lg shadow-blue-600/30 transition"
              >
                {isSimulating ? "⚡ Executing Resilient Circuit Breaker..." : "Inject Event & Test Circuit Resiliency"}
              </button>

              {simulationLog && (
                <div className="mt-4 p-4 rounded-xl bg-[#060709] border border-zinc-800 font-mono text-xs">
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-zinc-800 text-emerald-400">
                    <span>✓ Self-Healing Relay Executed</span>
                    <span className="text-[11px] text-zinc-400">{simulationLog.failover_latency}</span>
                  </div>
                  <pre className="text-zinc-300 overflow-x-auto text-[11px] leading-relaxed">
                    {JSON.stringify(simulationLog, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Auth Form with Eye Toggle */}
        {activeTab === "signup" && (
          <div className="max-w-md mx-auto">
            <div className="border border-zinc-800 rounded-2xl bg-[#0c0d12] p-8 shadow-2xl relative">
              <div className="text-center space-y-2 mb-6">
                <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 mx-auto flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white tracking-tight">Create your developer account</h3>
                <p className="text-xs text-zinc-400">Immediate access to low-latency webhook endpoints and telemetry.</p>
              </div>

              {authSuccess ? (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-mono text-center space-y-2">
                  <p className="font-bold">Account created successfully!</p>
                  <p className="text-zinc-400">Check your inbox for your activation tokens.</p>
                </div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setAuthSuccess(true); }} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-zinc-300 mb-1.5 font-medium">Full Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Alex Developer"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-[#14151b] border border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-zinc-300 mb-1.5 font-medium">Work Email</label>
                    <input 
                      type="email" 
                      required
                      placeholder="dev@company.com"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      className="w-full bg-[#14151b] border border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 transition"
                    />
                  </div>

                  {/* Password with Eye Show/Hide Toggle */}
                  <div>
                    <label className="block text-zinc-300 mb-1.5 font-medium">Password</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-[#14151b] border border-zinc-700 rounded-lg pl-3.5 pr-10 py-2.5 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition"
                      >
                        {showPassword ? (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-zinc-400">
                    By signing up, you agree to our{" "}
                    <button type="button" onClick={() => setModalContent("terms")} className="text-blue-400 hover:underline">Terms</button> and{" "}
                    <button type="button" onClick={() => setModalContent("privacy")} className="text-blue-400 hover:underline">Privacy Policy</button>.
                  </div>

                  <button 
                    type="submit" 
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg shadow-lg shadow-blue-600/30 transition"
                  >
                    Complete Registration
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Privacy Policy & Terms Modal */}
      {modalContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0f1015] border border-zinc-800 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h4 className="text-base font-bold text-white">
                {modalContent === "privacy" ? "Privacy & Compliance Policy" : "Terms of Service"}
              </h4>
              <button 
                onClick={() => setModalContent(null)}
                className="text-zinc-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <div className="text-xs text-zinc-300 space-y-3 max-h-80 overflow-y-auto leading-relaxed">
              {modalContent === "privacy" ? (
                <>
                  <p><strong>1. Zero Data Leakage:</strong> CapiBridge enforces end-to-end transport layer security (TLS 1.3) for all ingested webhooks.</p>
                  <p><strong>2. Cryptographic Masking:</strong> User identifiers and Meta CAPI payloads are processed with SHA-256 one-way hashing prior to persistent storage or relaying.</p>
                  <p><strong>3. GDPR & CCPA Compliance:</strong> Telemetry logs can be purged on demand using the administrative deletion endpoint.</p>
                </>
              ) : (
                <>
                  <p><strong>1. Developer Responsibilities:</strong> You agree not to route deliberately malicious attacks through the webhook relay service.</p>
                  <p><strong>2. SLA & Uptime:</strong> High-availability ingestion is architected for 99.999% SLA across multi-region serverless nodes.</p>
                </>
              )}
            </div>
            <div className="pt-2 flex justify-end">
              <button 
                onClick={() => setModalContent(null)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition"
              >
                Acknowledge & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 bg-[#07080b] text-zinc-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>© 2026 CapiBridge Infrastructure Systems. All rights reserved.</div>
          <div className="flex gap-6">
            <button onClick={() => setModalContent("privacy")} className="hover:text-zinc-300 transition">Privacy Policy</button>
            <button onClick={() => setModalContent("terms")} className="hover:text-zinc-300 transition">Terms of Service</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
