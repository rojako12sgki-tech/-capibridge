import { readJson } from "@/lib/http/read-json";
﻿"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AnalyticsData {
  totalEvents: number;
  successfulEvents: number;
  failedEvents: number;
  avgLatency: number;
  peakHour: string;
  topSources: Array<{ name: string; count: number }>;
  dailyStats: Array<{ date: string; events: number; failures: number }>;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const res = await fetch("/api/analytics");
      if (res.ok) {
        const result = await res.json() as { data?: any };
        setData(result.data);
      }
    } catch (err) {
      console.error("Failed to load analytics:", err);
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

  const successRate = data ? ((data.successfulEvents / data.totalEvents) * 100).toFixed(1) : "0";

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="text-slate-400 mt-1">Track your integration performance</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Total Events</CardDescription>
              <CardTitle className="text-3xl text-white">{data?.totalEvents || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Success Rate</CardDescription>
              <CardTitle className="text-3xl text-green-400">{successRate}%</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Failed Events</CardDescription>
              <CardTitle className="text-3xl text-red-400">{data?.failedEvents || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Avg Latency</CardDescription>
              <CardTitle className="text-3xl text-blue-400">{data?.avgLatency || 0}ms</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Top Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.topSources?.map((source, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-slate-300">{source.name}</span>
                  <Badge className="bg-blue-500/20 text-blue-400">{source.count} events</Badge>
                </div>
              )) || <p className="text-slate-400">No data available</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
