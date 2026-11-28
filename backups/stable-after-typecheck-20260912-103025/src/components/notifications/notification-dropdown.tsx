"use client";

import { useEffect, useState } from "react";
import { Button } from "../ui/button";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

interface NotificationDropdownProps {
  onClose: () => void;
  onMarkAsRead: () => void;
}

export function NotificationDropdown({ onClose, onMarkAsRead }: NotificationDropdownProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      const res = await fetch("/api/notifications?limit=10");
      const data = await res.json() as Record<string, any>;
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(notificationId: string) {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId })
      });
      loadNotifications();
      onMarkAsRead();
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  }

  async function markAllAsRead() {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true })
      });
      loadNotifications();
      onMarkAsRead();
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  }

  function formatTime(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }

  function getTypeColor(type: string) {
    switch (type) {
      case "error": return "border-l-red-500";
      case "warning": return "border-l-yellow-500";
      case "success": return "border-l-green-500";
      default: return "border-l-blue-500";
    }
  }

  return (
    <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-800 bg-slate-900 shadow-xl z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <h3 className="font-semibold text-white">Notifications</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={markAllAsRead}
          className="text-xs text-slate-400 hover:text-white"
        >
          Mark all as read
        </Button>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            No notifications
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 border-l-4 ${getTypeColor(notification.type)} ${
                  notification.isRead ? "bg-slate-900" : "bg-slate-800/50"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-white">
                      {notification.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-400">
                      {notification.message}
                    </p>
                    <div className="mt-2 text-xs text-slate-500">
                      {formatTime(notification.createdAt)}
                    </div>
                  </div>
                  {!notification.isRead && (
                    <button
                      onClick={() => markAsRead(notification.id)}
                      className="ml-2 text-xs text-blue-400 hover:text-blue-300"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
                {notification.link && (
                  <a
                    href={notification.link}
                    className="mt-2 inline-block text-xs text-blue-400 hover:text-blue-300"
                  >
                    View details →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 py-3 border-t border-slate-800">
        <a
          href="/notifications"
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          View all notifications →
        </a>
      </div>
    </div>
  );
}
