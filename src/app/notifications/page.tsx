"use client";

import { readJson } from "@/lib/http/read-json";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadNotifications();
  }, [filter]);

  async function loadNotifications() {
    try {
      const res = await fetch(`/api/notifications?limit=100`);
      const data = await res.json() as Record<string, any>;
      let notifications = data.notifications || [];

      if (filter === "unread") {
        notifications = notifications.filter((n: any) => !n.isRead);
      } else if (filter === "read") {
        notifications = notifications.filter((n: any) => n.isRead);
      }

      setNotifications(notifications);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(id: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id })
    });
    loadNotifications();
  }

  async function markAllAsRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true })
    });
    loadNotifications();
  }

  async function testNotification() {
    try {
      const csrfRes = await fetch("/api/csrf");
      const { token } = await csrfRes.json() as { token: string };

      const res = await fetch("/api/notifications/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": token
        },
        body: JSON.stringify({})
      });

      if (res.ok) {
        loadNotifications();
      }
    } catch (err) {
      console.error("Failed to create test notification:", err);
    }
  }

  function formatTime(dateString: string) {
    return new Date(dateString).toLocaleString();
  }

  function getTypeColor(type: string) {
    switch (type) {
      case "error": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "warning": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "success": return "bg-green-500/20 text-green-400 border-green-500/30";
      default: return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    }
  }

  return (
    <main className="surface-grid flex min-h-screen flex-col px-4">
      <header className="flex items-center justify-between border-b border-slate-800 py-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-sm text-slate-400 mt-1">
            Stay updated with your system activity
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={markAllAsRead} variant="outline">
            Mark all as read
          </Button>
          <Button onClick={testNotification} variant="secondary">
            Test Notification
          </Button>
        </div>
      </header>

      <section className="mx-auto mt-8 w-full max-w-4xl space-y-4">
        {/* Filters */}
        <div className="flex gap-2">
          {["all", "unread", "read"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
          </div>
        ) : notifications.length === 0 ? (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="py-12 text-center text-slate-400">
              No notifications found
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {notifications.map((notification) => (
              <Card
                key={notification.id}
                className={`bg-slate-900/50 border-slate-800 ${
                  !notification.isRead ? "border-l-4 border-l-blue-500" : ""
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getTypeColor(notification.type)}>
                          {notification.type}
                        </Badge>
                        <span className="text-xs text-slate-500">
                          {formatTime(notification.createdAt)}
                        </span>
                      </div>
                      <h3 className="text-base font-medium text-white">
                        {notification.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        {notification.message}
                      </p>
                      {notification.link && (
                        <a
                          href={notification.link}
                          className="mt-2 inline-block text-sm text-blue-400 hover:text-blue-300"
                        >
                          View details â†’
                        </a>
                      )}
                    </div>
                    {!notification.isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsRead(notification.id)}
                        className="text-xs"
                      >
                        Mark as read
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
