"use client";

import React, { useState } from "react";
import { 
  User, 
  ShieldCheck, 
  KeyRound, 
  Smartphone, 
  Laptop, 
  Check, 
  LogOut, 
  AlertTriangle 
} from "lucide-react";
import { motion } from "framer-motion";

interface SessionItem {
  id: string;
  device: string;
  browser: string;
  location: string;
  ip: string;
  current: boolean;
}

export function ProfileSecurityView() {
  const [activeTab, setActiveTab] = useState<"general" | "security">("general");

  // بيانات الحساب العامة
  const [name, setName] = useState("Alex Rivera");
  const [email, setEmail] = useState("alex@domain.com");
  const [selectedTheme, setSelectedTheme] = useState("blue");

  // الجلسات النشطة
  const [sessions, setSessions] = useState<SessionItem[]>([
    {
      id: "1",
      device: "MacBook Pro",
      browser: "Chrome (v130)",
      location: "San Francisco, US",
      ip: "192.168.1.42",
      current: true,
    },
    {
      id: "2",
      device: "iPhone 16 Pro",
      browser: "Safari Mobile",
      location: "San Francisco, US",
      ip: "10.0.0.12",
      current: false,
    },
  ]);

  const themes = [
    { name: "blue", label: "Classic Blue", class: "bg-blue-600" },
    { name: "violet", label: "Modern Violet", class: "bg-violet-600" },
    { name: "emerald", label: "Emerald Green", class: "bg-emerald-600" },
    { name: "neutral", label: "Monochrome", class: "bg-neutral-900" },
  ];

  const revokeSession = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id));
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-sm text-neutral-500 mt-1">Manage your credentials, active sessions, and appearance.</p>
        
        {/* Navigation Tabs */}
        <div className="flex gap-4 mt-6">
          <button
            onClick={() => setActiveTab("general")}
            className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "general"
                ? "border-primary text-foreground"
                : "border-transparent text-neutral-500 hover:text-foreground"
            }`}
          >
            General Profile
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "security"
                ? "border-primary text-foreground"
                : "border-transparent text-neutral-500 hover:text-foreground"
            }`}
          >
            Security & Sessions
          </button>
        </div>
      </div>

      {activeTab === "general" ? (
        <div className="space-y-6">
          {/* Profile Card */}
          <div className="p-6 border border-border rounded-xl bg-card space-y-5 shadow-sm">
            <h2 className="text-base font-semibold">Personal Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1">Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          </div>

          {/* Theme / Brand Accent Card */}
          <div className="p-6 border border-border rounded-xl bg-card space-y-4 shadow-sm">
            <h2 className="text-base font-semibold">Theme & Brand Color</h2>
            <p className="text-sm text-neutral-500">Pick an accent color to override the platform style instantly.</p>
            <div className="flex items-center gap-4 pt-2">
              {themes.map((t) => (
                <button
                  key={t.name}
                  onClick={() => setSelectedTheme(t.name)}
                  className={`flex items-center gap-2 p-2 px-3 rounded-lg border text-sm transition-all ${
                    selectedTheme === t.name
                      ? "border-primary bg-primary/5 font-medium"
                      : "border-border hover:bg-neutral-50 dark:hover:bg-neutral-800"
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full ${t.class}`} />
                  <span>{t.label}</span>
                  {selectedTheme === t.name && <Check className="w-3.5 h-3.5 text-primary ml-1" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <motion.button
              whileTap={{ scale: 0.97 }}
              className="px-5 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity shadow-sm"
            >
              Save Profile
            </motion.button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Password Change */}
          <div className="p-6 border border-border rounded-xl bg-card space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-primary" />
              <h2 className="text-base font-semibold">Update Password</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="password"
                placeholder="Current Password"
                className="px-3 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <input
                type="password"
                placeholder="New Password"
                className="px-3 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <input
                type="password"
                placeholder="Confirm Password"
                className="px-3 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex justify-end pt-2">
              <button className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors">
                Update Password
              </button>
            </div>
          </div>

          {/* Active Sessions */}
          <div className="p-6 border border-border rounded-xl bg-card space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Active Sessions</h2>
                <p className="text-sm text-neutral-500">Devices currently logged into your account.</p>
              </div>
            </div>

            <div className="divide-y divide-border pt-2">
              {sessions.map((s) => (
                <div key={s.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 border border-border rounded-lg bg-neutral-50 dark:bg-neutral-800">
                      {s.device.toLowerCase().includes("phone") ? (
                        <Smartphone className="w-5 h-5 text-neutral-500" />
                      ) : (
                        <Laptop className="w-5 h-5 text-neutral-500" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{s.device}</p>
                        {s.current && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                            Current Session
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-400">
                        {s.browser} • {s.location} • {s.ip}
                      </p>
                    </div>
                  </div>

                  {!s.current && (
                    <button
                      onClick={() => revokeSession(s.id)}
                      className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
                    >
                      Revoke Access
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
