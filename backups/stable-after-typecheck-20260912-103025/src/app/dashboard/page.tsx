"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { readJson } from "@/lib/http/read-json";

interface DashboardStats {
  totalProjects: number;
  totalWebhooks: number;
  successRate: number;
  failedEvents: number;
  activeMonitors: number;
  contractChanges: number;
  criticalIncidents: number;
  apiChecks: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => {
        if (!res.ok) router.push("/login");
        return res.ok ? res.json() : null;
      })
      .then(() => loadDashboard())
      .catch(() => router.push("/login"));
  }, []);

  async function loadDashboard() {
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const data = await readJson<{ stats: DashboardStats }>(res);
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load dashboard:", err);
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
            <h1 className="text-3xl font-bold text-white">Dashboard</h1>
            <p className="text-slate-400 mt-1">Overview of your integrations</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => router.push("/webhooks/new")} className="bg-blue-600 hover:bg-blue-700">
              + Add Webhook
            </Button>
            <Button onClick={() => router.push("/monitoring/new")} variant="outline">
              + Add Monitor
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Projects</CardDescription>
              <CardTitle className="text-3xl text-white">{stats?.totalProjects || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Webhooks</CardDescription>
              <CardTitle className="text-3xl text-white">{stats?.totalWebhooks || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Success Rate</CardDescription>
              <CardTitle className="text-3xl text-green-400">{stats?.successRate || 0}%</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Failed Events</CardDescription>
              <CardTitle className="text-3xl text-red-400">{stats?.failedEvents || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Active Monitors</CardDescription>
              <CardTitle className="text-3xl text-blue-400">{stats?.activeMonitors || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Contract Changes</CardDescription>
              <CardTitle className="text-3xl text-yellow-400">{stats?.contractChanges || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Critical Incidents</CardDescription>
              <CardTitle className="text-3xl text-red-400">{stats?.criticalIncidents || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">API Checks</CardDescription>
              <CardTitle className="text-3xl text-purple-400">{stats?.apiChecks || 0}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-400 text-sm">No recent activity</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white">System Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Webhook Ingestion</span>
                  <Badge className="bg-green-500/20 text-green-400">Operational</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">API Monitoring</span>
                  <Badge className="bg-green-500/20 text-green-400">Operational</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Contract Watch</span>
                  <Badge className="bg-green-500/20 text-green-400">Operational</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Notifications</span>
                  <Badge className="bg-green-500/20 text-green-400">Operational</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
