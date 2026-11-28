"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Check, 
  ChevronsUpDown, 
  KeyRound, 
  Webhook, 
  User, 
  Settings, 
  LogOut,
  Plus
} from "lucide-react";

interface Workspace {
  id: string;
  name: string;
  role: string;
}

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: "keys" | "webhooks" | "profile" | "security") => void;
}

export function Sidebar({ currentTab, onSelectTab }: SidebarProps) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([
    { id: "1", name: "Main Workspace", role: "Owner" },
    { id: "2", name: "Staging Env", role: "Admin" },
  ]);
  const [activeWorkspace, setActiveWorkspace] = useState(workspaces[0]);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  return (
    <aside className="w-64 border-r border-border bg-card flex flex-col h-screen select-none">
      <div className="p-4 border-b border-border relative">
        <button
          onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
          className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold">
              {activeWorkspace.name[0]}
            </div>
            <div className="text-right">
              <p className="text-sm font-medium leading-none">{activeWorkspace.name}</p>
              <span className="text-xs text-neutral-500">{activeWorkspace.role}</span>
            </div>
          </div>
          <ChevronsUpDown className="w-4 h-4 text-neutral-400" />
        </button>

        <AnimatePresence>
          {isSwitcherOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="absolute left-4 right-4 top-16 bg-card border border-border rounded-xl shadow-lg p-1.5 z-50"
            >
              <p className="text-xs font-semibold text-neutral-400 px-2 py-1">Workspaces</p>
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setActiveWorkspace(ws);
                    setIsSwitcherOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-md text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <span>{ws.name}</span>
                  {ws.id === activeWorkspace.id && <Check className="w-4 h-4 text-primary" />}
                </button>
              ))}
              <div className="border-t border-border mt-1 pt-1">
                <button className="w-full flex items-center gap-2 p-2 text-sm text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md">
                  <Plus className="w-4 h-4" />
                  <span>New Workspace</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        <NavItem 
          icon={<KeyRound className="w-4 h-4" />} 
          label="API Keys" 
          active={currentTab === "keys"} 
          onClick={() => onSelectTab("keys")}
        />
        <NavItem 
          icon={<Webhook className="w-4 h-4" />} 
          label="Webhooks" 
          active={currentTab === "webhooks"} 
          onClick={() => onSelectTab("webhooks")}
        />
        <NavItem 
          icon={<User className="w-4 h-4" />} 
          label="Profile" 
          active={currentTab === "profile"} 
          onClick={() => onSelectTab("profile")}
        />
        <NavItem 
          icon={<Settings className="w-4 h-4" />} 
          label="Security" 
          active={currentTab === "security"} 
          onClick={() => onSelectTab("security")}
        />
      </nav>

      <div className="p-4 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center font-semibold">
            U
          </div>
          <div>
            <p className="text-sm font-medium">Account</p>
            <p className="text-xs text-neutral-400">admin@domain.com</p>
          </div>
        </div>
        <button 
          title="Sign out"
          className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 rounded-md transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}

function NavItem({ 
  icon, 
  label, 
  active, 
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active 
          ? "bg-primary text-primary-foreground shadow-sm" 
          : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
      }`}
    >
      {icon}
      <span>{label}</span>
    </motion.button>
  );
}
