"use client";

import { useEffect, useState } from "react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";

interface WebhookEvent {
  id: string;
  source: string;
  eventType: string;
  status: string;
  attempts: number;
  createdAt: string;
  payload: any;
  errorMessage: string | null;
}

interface WebhookListProps {
  projectId: string;
}

export function WebhookList({ projectId }: WebhookListProps) {
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadEvents();
  }, [projectId, filter]);

  async function loadEvents() {
    try {
      const res = await fetch(`/api/webhooks/events?projectId=${projectId}&status=${filter}`);
      const data = await res.json() as Record<string, any>;
      setEvents(data.events || []);
    } catch (err) {
      console.error("Failed to load events:", err);
    } finally {
      setLoading(false);
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case "delivered": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "failed": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "pending": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "processing": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "replayed": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      default: return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  }

  function formatTime(dateString: string) {
    return new Date(dateString).toLocaleString();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-2">
        {["all", "pending", "delivered", "failed"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === status
                ? "bg-blue-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Events List */}
      {events.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          No webhook events found
        </div>
      ) : (
        <div className="space-y-2">
          {events.map((event) => (
            <Card key={event.id} className="bg-slate-900/50 border-slate-800">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={getStatusColor(event.status)}>
                        {event.status}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        {event.source} • {event.eventType}
                      </span>
                    </div>
                    <div className="text-sm text-slate-300">
                      {formatTime(event.createdAt)}
                      {event.attempts > 0 && (
                        <span className="ml-2 text-slate-500">
                          ({event.attempts} attempt{event.attempts > 1 ? "s" : ""})
                        </span>
                      )}
                    </div>
                    {event.errorMessage && (
                      <div className="mt-2 text-sm text-red-400">
                        {event.errorMessage}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => {/* View details */}}
                    >
                      View
                    </Button>
                    {event.status === "failed" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-xs bg-blue-600 hover:bg-blue-500"
                        onClick={() => {/* Replay */}}
                      >
                        Replay
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
