"use client";

import { readJson } from "@/lib/http/read-json";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ReplayEvent {
  id: string;
  webhookName: string;
  source: string;
  reason: string;
  attempts: number;
  lastAttempt: string;
  payload: any;
}

export default function ReplayQueuePage() {
  const [events, setEvents] = useState<ReplayEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    try {
      const res = await fetch("/api/replay-queue");
      if (res.ok) {
        const data = await readJson<{ events: ReplayEvent[] }>(res);
        setEvents(data.events || []);
      }
    } catch (err) {
      console.error("Failed to load replay queue:", err);
    } finally {
      setLoading(false);
    }
  }

  async function replaySelected() {
    try {
      await fetch("/api/replay-queue/replay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selected })
      });
      loadEvents();
      setSelected([]);
    } catch (err) {
      console.error("Failed to replay:", err);
    }
  }

  function toggleSelect(id: string) {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Replay Queue</h1>
            <p className="text-slate-400 mt-1">Failed events waiting for retry</p>
          </div>
          <div className="flex gap-2">
            {selected.length > 0 && (
              <Button onClick={replaySelected} className="bg-blue-600 hover:bg-blue-700">
                Replay {selected.length} Selected
              </Button>
            )}
            <Button variant="outline" onClick={() => setSelected(events.map(e => e.id))}>
              Select All
            </Button>
          </div>
        </div>

        {events.length === 0 ? (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="py-16 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                <span className="text-3xl">âœ“</span>
              </div>
              <h3 className="text-xl font-semibold text-white">Queue is empty</h3>
              <p className="text-slate-400 mt-2">All events have been processed successfully</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <Card key={event.id} className={`bg-slate-900/50 border-slate-800 ${selected.includes(event.id) ? "ring-2 ring-blue-500" : ""}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selected.includes(event.id)}
                        onChange={() => toggleSelect(event.id)}
                        className="mt-1 h-4 w-4 rounded border-slate-700 bg-slate-800 text-blue-600"
                      />
                      <div>
                        <CardTitle className="text-white">{event.webhookName}</CardTitle>
                        <CardDescription className="text-slate-400 mt-1">
                          {event.source}
                        </CardDescription>
                        <p className="text-sm text-red-400 mt-2">
                          Failure reason: {event.reason}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-red-500/20 text-red-400">
                      {event.attempts} attempts
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-slate-400">
                      Last attempt: {new Date(event.lastAttempt).toLocaleString()}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">View Payload</Button>
                      <Button variant="outline" size="sm" onClick={() => {
                        fetch(`/api/replay-queue/${event.id}/replay`, { method: "POST" });
                      }}>
                        Replay
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
