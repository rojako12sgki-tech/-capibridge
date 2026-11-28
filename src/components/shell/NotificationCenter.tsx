"use client";

import React, { useState } from "react";
import { Bell, Check, AlertTriangle, Info, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface SystemNotification {
  id: string;
  type: "warning" | "info" | "error";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<SystemNotification[]>([
    {
      id: "1",
      type: "warning",
      title: "Webhook Failing",
      message: "Endpoint https://api.client.com/c... returned HTTP 500.",
      timestamp: "5m ago",
      read: false,
    },
    {
      id: "2",
      type: "info",
      title: "Rate Limit Approaching",
      message: "You have utilized 85% of your hourly API quota.",
      timestamp: "1h ago",
      read: false,
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-neutral-600 dark:text-neutral-300"
        aria-label="Open notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-background" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between p-3.5 border-b border-border bg-neutral-50/50 dark:bg-neutral-900/50">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs text-neutral-500 hover:text-foreground flex items-center gap-1 transition-colors"
                >
                  <Check className="w-3 h-3" /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-border">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-neutral-400">No notifications at this time.</div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 flex gap-3 text-left transition-colors ${
                      item.read ? "opacity-60" : "bg-neutral-50/30 dark:bg-neutral-800/20"
                    }`}
                  >
                    <div className="mt-0.5">
                      {item.type === "warning" && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                      {item.type === "info" && <Info className="w-4 h-4 text-blue-500" />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-foreground">{item.title}</p>
                        <span className="text-[10px] text-neutral-400">{item.timestamp}</span>
                      </div>
                      <p className="text-xs text-neutral-500 leading-relaxed">{item.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
