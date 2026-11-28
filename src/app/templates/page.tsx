"use client";

import { readJson } from "@/lib/http/read-json";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  setupTime: string;
  integrations: string[];
  requiredPlan: string;
  features: string[];
  videoUrl: string;
  docsUrl: string;
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadTemplates();
  }, []);

  async function loadTemplates() {
    try {
      const res = await fetch("/api/templates/list");
      if (res.ok) {
        const data = await readJson<{ templates: Template[] }>(res);
        setTemplates(data.templates || []);
      }
    } catch (err) {
      console.error("Failed to load templates:", err);
    } finally {
      setLoading(false);
    }
  }

  const categories = ["all", ...Array.from(new Set(templates.map(t => t.category)))];

  const filteredTemplates = filter === "all"
    ? templates
    : templates.filter(t => t.category === filter);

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
            <h1 className="text-3xl font-bold text-white">Templates</h1>
            <p className="text-slate-400 mt-1">Pre-built integrations for common use cases</p>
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

        {/* Templates Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <Card key={template.id} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-white">{template.name}</CardTitle>
                    <CardDescription className="text-slate-400 mt-1">
                      {template.description}
                    </CardDescription>
                  </div>
                  <Badge className={
                    template.requiredPlan === "free" ? "bg-green-500/20 text-green-400" :
                    template.requiredPlan === "pro" ? "bg-blue-500/20 text-blue-400" :
                    "bg-purple-500/20 text-purple-400"
                  }>
                    {template.requiredPlan}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 text-sm text-slate-400">
                  <span>â±ï¸ {template.setupTime}</span>
                  <span>ðŸ”— {template.integrations.join(", ")}</span>
                </div>

                <div>
                  <p className="text-sm font-medium text-white mb-2">Features:</p>
                  <ul className="space-y-1">
                    {template.features.slice(0, 3).map((feature, i) => (
                      <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                        <span className="text-green-400">âœ“</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
                    Use Template
                  </Button>
                  <Button variant="outline" size="sm">
                    Docs
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="py-16 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-slate-500/20 flex items-center justify-center mb-4">
                <span className="text-3xl">ðŸ“‹</span>
              </div>
              <h3 className="text-xl font-semibold text-white">No templates found</h3>
              <p className="text-slate-400 mt-2">Try selecting a different category</p>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
