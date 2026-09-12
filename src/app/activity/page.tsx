import { readJson } from "@/lib/http/read-json";
﻿"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Activity {
  id: string;
  action: string;
  resource: string;
  user: string;
  timestamp: string;
}

export default function ActivityPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActivity();
  }, []);

  async function loadActivity() {
    try {
      const res = await fetch("/api/activity");
      if (res.ok) {
        const data = await readJson<{ activities: Activity[] }>(res);
        setActivities(data.activities || []);
      }
    } catch (err) {
      console.error("Failed to load activity:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="p-8 text-center text-slate-400">Loading...</div>;

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Activity Log</h1>
          <p className="text-slate-400 mt-1">Recent actions across your account</p>
        </div>

        {activities.length === 0 ? (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="py-12 text-center text-slate-400">
              No recent activity
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent>
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4 pb-4 border-b border-slate-800 last:border-0">
                    <div className="h-2 w-2 mt-2 rounded-full bg-blue-400" />
                    <div className="flex-1">
                      <p className="text-slate-300">
                        <span className="font-medium text-white">{activity.user}</span>{" "}
                        {activity.action}{" "}
                        <span className="text-blue-400">{activity.resource}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
