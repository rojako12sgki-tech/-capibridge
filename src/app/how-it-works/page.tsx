import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function HowItWorksPage() {
  const pipelineSteps = [
    {
      step: "01",
      title: "Ultra-Fast Edge Ingestion",
      tagline: "< 15ms Immediate Handshake",
      description:
        "External providers (Stripe, Shopify, Twilio, GitHub) send events to your unique CapiBridge proxy endpoint. We authenticate HMAC-SHA256 signatures immediately and return an instant HTTP 202 acknowledgment to prevent source timeouts.",
      features: ["HMAC-SHA256 signature verification", "Rate-limiting guard against DDoS", "Instant HTTP 202 acknowledgment"]
    },
    {
      step: "02",
      title: "Zero-Data-Loss Buffer & Encryption",
      tagline: "Persistent Payload Durability",
      description:
        "Every raw payload, header set, and query parameter is encrypted at rest (AES-GCM-256) and held in our durable ingestion log. If your destination server is rebooting, deploying, or experiencing downtime, no data is ever dropped.",
      features: ["AES-GCM-256 payload encryption", "Full raw header & body preservation", "Immutable audit timestamping"]
    },
    {
      step: "03",
      title: "Exponential Jittered Forwarding",
      tagline: "Anti-Thundering Herd Relay",
      description:
        "CapiBridge forwards the webhook to your internal target. If your endpoint responds with 5xx, 429, or network timeouts, our queue automatically retries using Full-Jitter Exponential Backoff, avoiding server overload during recovery.",
      features: ["Full-Jitter backoff formula", "Custom retry windows (up to 72 hours)", "Circuit breaker protection"]
    },
    {
      step: "04",
      title: "DLQ Isolation & Contract Healing",
      tagline: "1-Click Replay & Drift Detection",
      description:
        "Exhausted payloads move safely into your isolated Dead-Letter Queue (DLQ). Meanwhile, our Contract Watcher scans the payload against your OpenAPI spec, alerting you if breaking schema changes or missing keys caused the failure.",
      features: ["30-to-90 day encrypted DLQ storage", "Automated OpenAPI diff & drift detection", "1-Click bulk idempotent replays"]
    },
    {
      step: "05",
      title: "Human-in-the-Loop & Manual Emergency Bypass",
      tagline: "Zero-Dropped Customer Guarantee",
      description:
        "In mission-critical surges or third-party payment gateway latency, automated systems can hit edge cases. CapiBridge features a direct Founder/Engineer Cockpit with 1-click manual provisioning and forced webhook ingestion—ensuring no paying customer is ever blocked or left behind.",
      features: ["Founder-level emergency override cockpit", "Instant manual subscription & quota sync", "Zero-loss fallback during upstream gateway outages"]
    }
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-20 px-6 lg:px-8 selection:bg-indigo-500 selection:text-white">
      <div className="mx-auto max-w-6xl">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 mb-4 px-3 py-1 text-xs">
            Architectural Reliability Deep Dive
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            How CapiBridge Guarantees <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400">
              100% Webhook Delivery & Zero Loss
            </span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-400">
            A comprehensive look at our ingestion proxy, mathematical retry backoff engine, contract drift healing, and manual fail-safe cockpit.
          </p>
        </div>

        {/* Visual Pipeline Flow */}
        <div className="space-y-8">
          {pipelineSteps.map((item, idx) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-slate-800 bg-slate-900/40 p-8 transition-all hover:border-slate-700 hover:bg-slate-900/60"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Step indicator */}
                <div className="lg:col-span-2 flex items-center lg:flex-col lg:items-start gap-4">
                  <span className={`font-mono text-4xl sm:text-5xl font-black ${idx === 4 ? "text-emerald-500/70" : "text-indigo-500/60"}`}>
                    {item.step}
                  </span>
                  <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-wider">
                    Phase {idx + 1}
                  </span>
                </div>

                {/* Content */}
                <div className="lg:col-span-6 space-y-3">
                  <div className={`text-xs font-mono font-medium ${idx === 4 ? "text-emerald-400" : "text-indigo-400"}`}>
                    {item.tagline}
                  </div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    {item.title}
                    {idx === 4 && (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
                        Safety Net
                      </span>
                    )}
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Feature Checklist */}
                <div className="lg:col-span-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-5 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono mb-2">
                    Key Safeguards
                  </div>
                  {item.features.map((feature, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                      <span className="text-emerald-400 font-bold shrink-0">✓</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center border-t border-slate-800 pt-12">
          <h3 className="text-2xl font-bold text-white">Ready to secure your event pipeline?</h3>
          <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
            Stop losing webhooks to timeouts, server deployments, and schema mismatches. Start forwarding in under 3 minutes.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link href="/dashboard">
              <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-6 py-2">
                Open Dashboard
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" className="border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 px-6 py-2">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}