"use client";

import { readJson } from "@/lib/http/read-json";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Project {
  id: string;
  name: string;
  description: string;
  environment: string;
  webhooksCount: number;
  apisCount: number;
  createdAt: string;
}

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const res = await fetch("/api/project");
      if (res.ok) {
        const data = await readJson<{ projects: Project[] }>(res);
        setProjects(data.projects || []);
      }
    } catch (err) {
      console.error("Failed to load projects:", err);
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
            <h1 className="text-3xl font-bold text-white">Projects</h1>
            <p className="text-slate-400 mt-1">Manage your integrations</p>
          </div>
          <Button onClick={() => router.push("/projects/new")} className="bg-blue-600 hover:bg-blue-700">
            + New Project
          </Button>
        </div>

        {projects.length === 0 ? (
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="py-16 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-blue-500/20 flex items-center justify-center mb-4">
                <span className="text-3xl">ðŸ“</span>
              </div>
              <h3 className="text-xl font-semibold text-white">No projects yet</h3>
              <p className="text-slate-400 mt-2">Create your first project to get started</p>
              <Button onClick={() => router.push("/projects/new")} className="mt-6 bg-blue-600 hover:bg-blue-700">
                Create Project
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <Card key={project.id} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-white">{project.name}</CardTitle>
                      <CardDescription className="text-slate-400">{project.description}</CardDescription>
                    </div>
                    <Badge className={project.environment === "production" ? "bg-green-500/20 text-green-400" : "bg-slate-500/20 text-slate-400"}>
                      {project.environment}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span>{project.webhooksCount} webhooks</span>
                    <span>{project.apisCount} APIs</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">View</Button>
                    <Button variant="outline" size="sm" className="flex-1">Settings</Button>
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
