import Link from "next/link";

export function MarketingFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {/* Brand Info & Mission */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-mono shadow-md shadow-indigo-500/20">
                CB
              </span>
              <span>CapiBridge</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              The mission-critical Webhook Gateway & API Reliability Engine. Zero data-loss delivery, mathematical jittered retry queues, and automated schema-drift healing.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
              </span>
              <Link href="/status" className="text-xs font-medium text-slate-400 hover:text-emerald-400 transition-colors">
                All Systems Operational (99.99% Uptime)
              </Link>
            </div>
          </div>

          {/* Product Column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/webhooks" className="text-slate-400 hover:text-white transition-colors">
                  Webhook Gateway
                </Link>
              </li>
              <li>
                <Link href="/replay-queue" className="text-slate-400 hover:text-white transition-colors">
                  Dead-Letter Queue
                </Link>
              </li>
              <li>
                <Link href="/contract-watch" className="text-slate-400 hover:text-white transition-colors">
                  Schema Drift Healing
                </Link>
              </li>
              <li>
                <Link href="/monitoring" className="text-slate-400 hover:text-white transition-colors">
                  Latency & Telemetry
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-slate-400 hover:text-white transition-colors">
                  Plans & Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Developers & Docs */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Developers</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/docs" className="text-slate-400 hover:text-white transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/docs" className="text-slate-400 hover:text-white transition-colors">
                  API Reference
                </Link>
              </li>
              <li>
                <Link href="/templates" className="text-slate-400 hover:text-white transition-colors">
                  Integration Recipes
                </Link>
              </li>
              <li>
                <Link href="/activity" className="text-slate-400 hover:text-white transition-colors">
                  Changelog & Updates
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="text-slate-400 hover:text-white transition-colors">
                  Architecture Overview
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Trust & Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/privacy" className="text-slate-400 hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-400 hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/incidents" className="text-slate-400 hover:text-white transition-colors">
                  Incident History
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/help" className="text-slate-400 hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Compliance */}
        <div className="mt-12 border-t border-slate-900 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {currentYear} CapiBridge Systems Inc. All rights reserved. Enterprise Webhook Relay and API Contract Guard.
          </p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-400">
              <svg className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
              HMAC-SHA256 Encrypted
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <svg className="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
              SOC2 Ready
            </span>
            <span>License: Enterprise SaaS & API Client</span>
          </div>
        </div>
      </div>
    </footer>
  );
}