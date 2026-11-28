"use client";

import { readJson } from "@/lib/http/read-json";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Monitor {
  id: string;
  name: string;
  url: string;
  method: string;
  status: string;
  uptime: number;
  latency: number;
  lastCheck: string;
}

export default function MonitoringPage() {
  const router = useRouter();
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMonitors();
  }, []);

  async function loadMonitors() {
    try {
      const res = await fetch("/api/monitoring");
      if (res.ok) {
        const data = await readJson<{ monitors: Monitor[] }>(res);
        setMonitors(data.monitors || []);
      }
    } catch (err) {
      console.error("Failed to load monitors:", err);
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
            <h1 className="text-3xl font-bold text-white">API Monitoring</h1>
            <p className="text-slate-400 mt-1">Monitor API health and performance</p>
          </div>
          <Button onClick={() => router.push("/monitoring/new")} className="bg-blue-600 hover:bg-blue-700">
            + Add Monitor
          </Button>
        </div>

        {monitors.length === 0 ? (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="py-16 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-blue-500/20 flex items-center justify-center mb-4">
                <span className="text-3xl">ðŸ“Š</span>
              </div>
              <h3 className="text-xl font-semibold text-white">No monitors yet</h3>
              <p className="text-slate-400 mt-2">Set up your first API monitor</p>
              <Button onClick={() => router.push("/monitoring/new")} className="mt-6 bg-blue-600 hover:bg-blue-700">
                Add Monitor
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {monitors.map((monitor) => (
              <Card key={monitor.id} className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-white">{monitor.name}</CardTitle>
                        <Badge className={monitor.status === "up" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                          {monitor.status.toUpperCase()}
                        </Badge>
                      </div>
                      <CardDescription className="text-slate-400 mt-1">
                        {monitor.method} {monitor.url}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-8 text-sm">
                      <div>
                        <p className="text-slate-400">Uptime</p>
                        <p className={`font-semibold ${monitor.uptime >= 99 ? "text-green-400" : monitor.uptime >= 95 ? "text-yellow-400" : "text-red-400"}`}>
                          {monitor.uptime}%
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Latency</p>
                        <p className={`font-semibold ${monitor.latency < 200 ? "text-green-400" : monitor.latency < 500 ? "text-yellow-400" : "text-red-400"}`}>
                          {monitor.latency}ms
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Last Check</p>
                        <p className="font-semibold text-slate-300">{new Date(monitor.lastCheck).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => router.push(`/monitoring/${monitor.id}`)}>
                        View Details
                      </Button>
                      <Button variant="outline" size="sm">Test Now</Button>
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
