"use client";

import React from "react";
import { Search, Flame } from "lucide-react";
import { NotificationCenter } from "./NotificationCenter";

interface TopbarProps {
  isTestMode: boolean;
  onToggleMode: (val: boolean) => void;
  onOpenCommand: () => void;
}

export function GlobalTopbar({ isTestMode, onToggleMode, onOpenCommand }: TopbarProps) {
  return (
    <header className="h-14 border-b border-border bg-card/60 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {/* Quick Search Launcher */}
        <button
          onClick={onOpenCommand}
          className="flex items-center gap-2.5 px-3 py-1.5 border border-border rounded-lg bg-neutral-50/50 dark:bg-neutral-900/50 text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Quick search...</span>
          <kbd className="ml-4 font-mono text-[10px] bg-background border border-border px-1.5 py-0.5 rounded shadow-2xs">
            Ctrl K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-4">
        {/* Stripe-style Test / Live Mode Switcher */}
        <div className="flex items-center gap-2 bg-neutral-100 dark:bg-neutral-800/60 p-1 rounded-lg border border-border">
          <button
            onClick={() => onToggleMode(false)}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              !isTestMode
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-neutral-500 hover:text-foreground"
            }`}
          >
            Live
          </button>
          <button
            onClick={() => onToggleMode(true)}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              isTestMode
                ? "bg-amber-600 text-white shadow-xs"
                : "text-neutral-500 hover:text-foreground"
            }`}
          >
            Test
          </button>
        </div>

        <NotificationCenter />
      </div>
    </header>
  );
}
