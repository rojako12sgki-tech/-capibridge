"use client";

import { readJson } from "@/lib/http/read-json";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ContractChange {
  id: string;
  apiName: string;
  changeType: string;
  severity: string;
  detectedAt: string;
  description: string;
}

export default function ContractWatchPage() {
  const [changes, setChanges] = useState<ContractChange[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChanges();
  }, []);

  async function loadChanges() {
    try {
      const res = await fetch("/api/contract-watch");
      if (res.ok) {
        const data = await readJson<{ changes: ContractChange[] }>(res);
        setChanges(data.changes || []);
      }
    } catch (err) {
      console.error("Failed to load contract changes:", err);
    } finally {
      setLoading(false);
    }
  }

  function getSeverityColor(severity: string) {
    switch (severity) {
      case "breaking": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "non-breaking": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      default: return "bg-slate-500/20 text-slate-400 border-slate-500/30";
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
            <h1 className="text-3xl font-bold text-white">Contract Watch</h1>
            <p className="text-slate-400 mt-1">Monitor API schema changes</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700">
            + Add API to Watch
          </Button>
        </div>

        {changes.length === 0 ? (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="py-16 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                <span className="text-3xl">âœ“</span>
              </div>
              <h3 className="text-xl font-semibold text-white">No contract changes detected</h3>
              <p className="text-slate-400 mt-2">All monitored APIs are stable</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {changes.map((change) => (
              <Card key={change.id} className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-white">{change.apiName}</CardTitle>
                        <Badge className={getSeverityColor(change.severity)}>
                          {change.severity}
                        </Badge>
                      </div>
                      <CardDescription className="text-slate-400 mt-1">
                        {change.description}
                      </CardDescription>
                    </div>
                    <Badge className="bg-slate-500/20 text-slate-400">
                      {change.changeType}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-slate-400">
                      Detected: {new Date(change.detectedAt).toLocaleString()}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">View Details</Button>
                      <Button variant="outline" size="sm">Mark as Reviewed</Button>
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
