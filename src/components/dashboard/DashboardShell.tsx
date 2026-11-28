"use client";

import React, { useState } from "react";
import { 
  KeyRound, 
  Webhook, 
  Activity, 
  FileText, 
  Shield, 
  User, 
  LayoutDashboard,
  Layers
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { GlobalTopbar } from "@/components/shell/GlobalTopbar";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { ApiLogsView } from "@/components/dashboard/ApiLogsView";
import { WebhooksInspectorView } from "@/components/dashboard/WebhooksInspectorView";
import { ConversionsEngineView } from "@/components/dashboard/ConversionsEngineView";

export function DashboardShell() {
  const [activeTab, setActiveTab] = useState<string>("conversions");
  const [isTestMode, setIsTestMode] = useState<boolean>(false);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);

  const handleToggleMode = (val: boolean) => {
    setIsTestMode(val);
    toast.info(val ? "Switched to Test Environment (Sandbox)" : "Switched to Live Production Environment");
  };

  const navItems = [
    { id: "conversions", label: "CAPI Conversions", icon: Activity },
    { id: "logs", label: "API Request Logs", icon: FileText },
    { id: "webhooks", label: "Webhooks Stream", icon: Webhook },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans antialiased">
      {/* Toast Engine */}
      <Toaster position="bottom-right" richColors />

      {/* Global Topbar with Quick Search & Test/Live Switch */}
      <GlobalTopbar
        isTestMode={isTestMode}
        onToggleMode={handleToggleMode}
        onOpenCommand={() => setCommandOpen(true)}
      />

      {/* Command Palette (Cmd+K) */}
      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={(tab) => {
          setActiveTab(tab);
          toast.success(`Navigated to ${tab}`);
        }}
      />

      <div className="flex-1 flex">
        {/* Modern Sidebar */}
        <aside className="w-64 border-r border-border bg-card/40 p-4 hidden md:flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 px-3 py-2">
              <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">
                CB
              </div>
              <div>
                <span className="font-bold text-sm tracking-tight block">Capibridge</span>
                <span className="text-[10px] text-neutral-400 font-mono">v1.2.0-prod</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 px-3">
                Core Modules
              </span>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border pt-4 px-3">
            <div className="flex items-center justify-between text-xs text-neutral-500 font-mono">
              <span>Environment:</span>
              <span className={`font-bold ${isTestMode ? "text-amber-500" : "text-emerald-500"}`}>
                {isTestMode ? "TEST-SANDBOX" : "LIVE-PROD"}
              </span>
            </div>
          </div>
        </aside>

        {/* Dynamic Workspace Container */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === "conversions" && <ConversionsEngineView />}
          {activeTab === "logs" && <ApiLogsView />}
          {activeTab === "webhooks" && <WebhooksInspectorView />}
        </main>
      </div>
    </div>
  );
}
