"use client";

import React, { useEffect, useState } from "react";
import { Search, KeyRound, Webhook, Shield, Activity, User, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
}

export function CommandPalette({ isOpen, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        isOpen ? onClose() : null;
      }
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const items = [
    { id: "keys", label: "Manage API Keys", icon: <KeyRound className="w-4 h-4" /> },
    { id: "webhooks", label: "Inspect Webhook Endpoints", icon: <Webhook className="w-4 h-4" /> },
    { id: "conversions", label: "CAPI Live Conversions Stream", icon: <Activity className="w-4 h-4" /> },
    { id: "security", label: "Security & Active Sessions", icon: <Shield className="w-4 h-4" /> },
    { id: "profile", label: "Account Settings", icon: <User className="w-4 h-4" /> },
  ];

  const filtered = items.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            className="relative w-full max-w-xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-10"
          >
            <div className="flex items-center px-4 border-b border-border">
              <Search className="w-4 h-4 text-neutral-400 mr-2" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or navigate..."
                className="w-full py-3.5 bg-transparent text-sm focus:outline-none text-foreground placeholder:text-neutral-400"
              />
              <kbd className="px-1.5 py-0.5 text-[10px] bg-neutral-100 dark:bg-neutral-800 border border-border rounded text-neutral-400 font-mono">
                ESC
              </kbd>
            </div>

            <div className="p-2 max-h-72 overflow-y-auto space-y-1">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-200 group transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-400 group-hover:text-primary transition-colors">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-neutral-400" />
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="p-4 text-center text-xs text-neutral-400">No matching commands found.</div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
