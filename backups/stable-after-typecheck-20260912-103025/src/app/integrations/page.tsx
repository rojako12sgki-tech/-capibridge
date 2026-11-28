"use client";

import { readJson } from "@/lib/http/read-json";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Integration {
  id: string;
  name: string;
  description: string;
  category: string;
  status: string;
  logo: string;
  connected?: boolean;
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadIntegrations();
  }, []);

  async function loadIntegrations() {
    try {
      const res = await fetch("/api/integrations/available");
      if (res.ok) {
        const data = await readJson<{ integrations: Integration[] }>(res);
        setIntegrations(data.integrations || []);
      }
    } catch (err) {
      console.error("Failed to load integrations:", err);
    } finally {
      setLoading(false);
    }
  }

  const categories = ["all", ...Array.from(new Set(integrations.map(i => i.category)))];

  const filteredIntegrations = filter === "all"
    ? integrations
    : integrations.filter(i => i.category === filter);

  if (loading) {
    return (
      <main className="min-h-screen p-8">
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Integrations</h1>
            <p className="text-slate-400 mt-1">Connect your favorite tools</p>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant={filter === category ? "default" : "outline"}
              onClick={() => setFilter(category)}
              className={filter === category ? "bg-blue-600 hover:bg-blue-700" : ""}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Button>
          ))}
        </div>

        {/* Integrations Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredIntegrations.map((integration) => (
            <Card key={integration.id} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-slate-800 flex items-center justify-center">
                    <span className="text-2xl">
                      {integration.id === "stripe" && "ðŸ’³"}
                      {integration.id === "slack" && "ðŸ’¬"}
                      {integration.id === "discord" && "ðŸŽ®"}
                      {integration.id === "telegram" && "ðŸ“±"}
                      {integration.id === "github" && "ðŸ™"}
                      {integration.id === "shopify" && "ðŸ›ï¸"}
                      {integration.id === "n8n" && "âš™ï¸"}
                      {integration.id === "make" && "ðŸ”—"}
                      {integration.id === "zapier" && "âš¡"}
                    </span>
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-white">{integration.name}</CardTitle>
                    <CardDescription className="text-slate-400 mt-1">
                      {integration.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge className={
                    integration.status === "available" ? "bg-green-500/20 text-green-400" :
                    integration.status === "coming_soon" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-slate-500/20 text-slate-400"
                  }>
                    {integration.status === "available" ? "Available" :
                     integration.status === "coming_soon" ? "Coming Soon" : "Beta"}
                  </Badge>
                  <Badge className="bg-slate-500/20 text-slate-400">
                    {integration.category}
                  </Badge>
                </div>

                <Button
                  className="w-full"
                  disabled={integration.status !== "available"}
                  variant={integration.status === "available" ? "default" : "secondary"}
                >
                  {integration.status === "available" ? "Connect" : "Coming Soon"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
