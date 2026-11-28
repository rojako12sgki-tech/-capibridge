import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Badge } from "@/components/ui/badge";

export function Footer() {
  return (
    <footer className="w-full border-t border-neutral-900 bg-black text-neutral-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-3 group">
              <BrandLogo size={28} />
              <span className="font-extrabold text-white text-base tracking-wider uppercase">
                CapiBridge
              </span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              Industrial-grade integration gateway. Autonomous webhook retry recovery, real-time payload observability, and distributed ledger synchronization.
            </p>
            <div className="pt-2">
              <Badge variant="success" pulsing={true} className="border-emerald-500/30 text-emerald-400 bg-emerald-950/30">
                Network Grid 100% Operational
              </Badge>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-300 mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/webhooks" className="hover:text-cyan-400 transition-colors">Webhook Ingestion</Link></li>
              <li><Link href="/replay-queue" className="hover:text-cyan-400 transition-colors">Zero-Loss Dead-Letter Queue</Link></li>
              <li><Link href="/contract-watch" className="hover:text-cyan-400 transition-colors">Schema Drift & Auto-Healing</Link></li>
              <li><Link href="/monitoring" className="hover:text-cyan-400 transition-colors">Telemetry & Latency</Link></li>
              <li><Link href="/templates" className="hover:text-cyan-400 transition-colors">Integration Templates</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-300 mb-3">
              Developers
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/docs" className="hover:text-cyan-400 transition-colors">API Reference & Docs</Link></li>
              <li><Link href="/analytics" className="hover:text-cyan-400 transition-colors">Delivery Analytics</Link></li>
              <li><Link href="/status" className="hover:text-cyan-400 transition-colors">Global Network Status</Link></li>
              <li><Link href="/activity" className="hover:text-cyan-400 transition-colors">Audit & Activity Log</Link></li>
              <li><Link href="/how-it-works" className="hover:text-cyan-400 transition-colors">Architecture Guide</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-300 mb-3">
              Trust & Legal
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/privacy" className="hover:text-cyan-400 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-cyan-400 transition-colors">Terms of Service</Link></li>
              <li><Link href="/incidents" className="hover:text-cyan-400 transition-colors">Incident Transparency</Link></li>
              <li><Link href="/contact" className="hover:text-cyan-400 transition-colors">Enterprise Support</Link></li>
              <li><Link href="/help" className="hover:text-cyan-400 transition-colors">Help & FAQ</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-neutral-900/90 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-neutral-400">
          <p className="font-mono">© {new Date().getFullYear()} CapiBridge Systems Inc. All rights reserved.</p>
          <div className="flex items-center gap-6 font-mono">
            <Link href="/terms" className="hover:text-cyan-400 transition-colors">Terms & SLA</Link>
            <Link href="/privacy" className="hover:text-cyan-400 transition-colors">Security Audit</Link>
            <Link href="/status" className="hover:text-cyan-400 transition-colors">99.99% Uptime</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}