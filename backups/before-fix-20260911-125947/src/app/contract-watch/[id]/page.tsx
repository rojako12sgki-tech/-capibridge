"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ContractDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [id, setId] = useState<string>("");

  useEffect(() => {
    params.then(p => {
      setId(p.id);
      fetch(`/api/contracts/${p.id}`)
        .then(res => res.json())
        .then(setData)
        .finally(() => setLoading(false));
    });
  }, [params]);

  if (loading) return <div className="p-8 text-center text-slate-400">Loading...</div>;
  if (!data || !data.contract) return <div className="p-8 text-center text-slate-400">Not found</div>;

  const contract = data.contract;
  const versions = data.versions || [];

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Button onClick={() => router.push("/contract-watch")}>← Back</Button>
        
        <h1 className="text-3xl font-bold text-white">{contract.name}</h1>
        <p className="text-slate-400">{contract.url}</p>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader><CardDescription>Type</CardDescription><CardTitle className="text-white">{contract.specType}</CardTitle></CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader><CardDescription>Versions</CardDescription><CardTitle className="text-white">{contract.versionsCount}</CardTitle></CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader><CardDescription>Changes</CardDescription><CardTitle className="text-white">{contract.recentChanges?.length || 0}</CardTitle></CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader><CardDescription>Version</CardDescription><CardTitle className="text-white">{contract.currentVersion || "—"}</CardTitle></CardHeader>
          </Card>
        </div>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader><CardTitle>Recent Changes</CardTitle></CardHeader>
          <CardContent>
            {!contract.recentChanges?.length ? (
              <p className="text-slate-400">No changes</p>
            ) : (
              <div className="space-y-2">
                {contract.recentChanges.map((c: any) => (
                  <div key={c.id} className="bg-slate-800/50 p-3 rounded">
                    <Badge className={c.changeType === "addition" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                      {c.changeType}
                    </Badge>
                    <p className="text-sm text-slate-300 mt-2">{c.description}</p>
                    <p className="text-xs text-slate-500 mt-1">{c.path} • {new Date(c.detectedAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader><CardTitle>Versions</CardTitle></CardHeader>
          <CardContent>
            {!versions.length ? (
              <p className="text-slate-400">No versions</p>
            ) : (
              <div className="space-y-2">
                {versions.map((v: any) => (
                  <div key={v.id} className="bg-slate-800/50 p-3 rounded flex justify-between items-center">
                    <div>
                      <p className="text-white font-medium">{v.version}</p>
                      <p className="text-xs text-slate-500">{new Date(v.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-2">
                      {v.changeSummary?.breaking > 0 && <Badge className="bg-red-500/20 text-red-400">{v.changeSummary.breaking} breaking</Badge>}
                      {v.changeSummary?.additions > 0 && <Badge className="bg-green-500/20 text-green-400">{v.changeSummary.additions} added</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
