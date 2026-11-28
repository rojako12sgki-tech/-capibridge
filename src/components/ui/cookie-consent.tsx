"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("capibridge_consent");
    if (!consent) {
      setVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("capibridge_consent", "accepted");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md w-[calc(100%-2rem)] rounded-xl border border-neutral-800 bg-neutral-950/95 p-4 shadow-2xl backdrop-blur-md">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400 mt-0.5">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="flex-1 text-xs text-neutral-300">
          <p className="font-semibold text-white mb-1">Developer Privacy & Cookie Policy</p>
          <p className="text-neutral-400 leading-relaxed">
            We use functional cookies to maintain encrypted sessions and payload telemetry. By using CapiBridge, you accept our{" "}
            <Link href="/terms" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
              Terms & SLA
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
              Privacy Policy
            </Link>.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={handleAccept}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white text-xs hover:bg-indigo-500 transition-colors shadow-sm"
            >
              Accept & Continue
            </button>
            <button
              onClick={() => setVisible(false)}
              className="rounded-lg border border-neutral-800 px-3 py-1.5 text-xs text-neutral-400 hover:bg-neutral-900 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
        <button
          onClick={() => setVisible(false)}
          className="text-neutral-500 hover:text-neutral-300"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
