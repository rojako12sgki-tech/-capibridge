import { readJson } from "@/lib/http/read-json";
﻿"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface UsageStats {
  webhooksUsed: number;
  webhooksLimit: number;
  apiChecksUsed: number;
  apiChecksLimit: number;
  replayOpsUsed: number;
  replayOpsLimit: number;
  storageUsed: number;
  storageLimit: number;
  billingCycleEnds: string;
}

export default function UsagePage() {
  const [usage, setUsage] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsage();
  }, []);

  async function loadUsage() {
    try {
      const res = await fetch("/api/usage");
      if (res.ok) {
        const data = await readJson<{ usage: UsageStats }>(res);
        setUsage(data.usage);
      }
    } catch (err) {
      console.error("Failed to load usage:", err);
    } finally {
      setLoading(false);
    }
  }

  function UsageBar({ used, limit, label }: { used: number; limit: number; label: string }) {
    const percentage = Math.min((used / limit) * 100, 100);
    const color = percentage >= 90 ? "bg-red-500" : percentage >= 70 ? "bg-yellow-500" : "bg-green-500";

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">{label}</span>
          <span className="text-white font-medium">{used.toLocaleString()} / {limit.toLocaleString()}</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div className={`h-full ${color} transition-all`} style={{ width: `${percentage}%` }} />
        </div>
      </div>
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
      <div className="mx-auto max-w-4xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Usage</h1>
          <p className="text-slate-400 mt-1">Track your consumption and limits</p>
        </div>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Current Usage</CardTitle>
            <CardDescription className="text-slate-400">
              Billing cycle ends: {usage?.billingCycleEnds ? new Date(usage.billingCycleEnds).toLocaleDateString() : "N/A"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <UsageBar
              used={usage?.webhooksUsed || 0}
              limit={usage?.webhooksLimit || 100}
              label="Webhook Events"
            />
            <UsageBar
              used={usage?.apiChecksUsed || 0}
              limit={usage?.apiChecksLimit || 50}
              label="API Checks"
            />
            <UsageBar
              used={usage?.replayOpsUsed || 0}
              limit={usage?.replayOpsLimit || 100}
              label="Replay Operations"
            />
            <UsageBar
              used={usage?.storageUsed || 0}
              limit={usage?.storageLimit || 1000}
              label="Storage (MB)"
            />
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Need more?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-400 mb-4">
              Upgrade your plan to increase limits and access more features
            </p>
            <a href="/pricing">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium">
                View Plans
              </button>
            </a>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
