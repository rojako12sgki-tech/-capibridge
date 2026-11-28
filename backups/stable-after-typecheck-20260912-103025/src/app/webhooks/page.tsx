"use client";

import { readJson } from "@/lib/http/read-json";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Webhook {
  id: string;
  name: string;
  source: string;
  destination: string;
  status: string;
  successRate: number;
  failedEvents: number;
  lastFailure: string | null;
}

export default function WebhooksPage() {
  const router = useRouter();
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWebhooks();
  }, []);

  async function loadWebhooks() {
    try {
      const res = await fetch("/api/webhooks");
      if (res.ok) {
        const data = await readJson<{ webhooks: Webhook[] }>(res);
        setWebhooks(data.webhooks || []);
      }
    } catch (err) {
      console.error("Failed to load webhooks:", err);
    } finally {
      setLoading(false);
    }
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
            <h1 className="text-3xl font-bold text-white">Webhooks</h1>
            <p className="text-slate-400 mt-1">Manage webhook recovery</p>
          </div>
          <Button onClick={() => router.push("/webhooks/new")} className="bg-blue-600 hover:bg-blue-700">
            + Add Webhook
          </Button>
        </div>

        {webhooks.length === 0 ? (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="py-16 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-blue-500/20 flex items-center justify-center mb-4">
                <span className="text-3xl">ðŸ”—</span>
              </div>
              <h3 className="text-xl font-semibold text-white">No webhooks yet</h3>
              <p className="text-slate-400 mt-2">Set up your first webhook to start receiving events</p>
              <Button onClick={() => router.push("/webhooks/new")} className="mt-6 bg-blue-600 hover:bg-blue-700">
                Add Webhook
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {webhooks.map((webhook) => (
              <Card key={webhook.id} className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-white">{webhook.name}</CardTitle>
                      <CardDescription className="text-slate-400 mt-1">
                        {webhook.source} â†’ {webhook.destination}
                      </CardDescription>
                    </div>
                    <Badge className={webhook.status === "active" ? "bg-green-500/20 text-green-400" : "bg-slate-500/20 text-slate-400"}>
                      {webhook.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <p className="text-slate-400">Success Rate</p>
                        <p className={`font-semibold ${webhook.successRate >= 95 ? "text-green-400" : webhook.successRate >= 80 ? "text-yellow-400" : "text-red-400"}`}>
                          {webhook.successRate}%
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Failed Events</p>
                        <p className="font-semibold text-red-400">{webhook.failedEvents}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Last Failure</p>
                        <p className="font-semibold text-slate-300">{webhook.lastFailure ? new Date(webhook.lastFailure).toLocaleDateString() : "Never"}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => router.push(`/webhooks/${webhook.id}`)}>
                        View Details
                      </Button>
                      <Button variant="outline" size="sm">Replay Failed</Button>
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
