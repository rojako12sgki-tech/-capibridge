"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [projectName, setProjectName] = useState("");
  const [projectType, setProjectType] = useState("webhook");

  async function handleComplete() {
    try {
      await fetch("/api/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: projectName,
          type: projectType
        })
      });
      router.push("/dashboard");
    } catch (err) {
      console.error("Failed to create project:", err);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-2xl bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-2xl text-white">Welcome to Capibridge!</CardTitle>
          <CardDescription className="text-slate-400">
            Let's set up your first integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-slate-300">Project Name</Label>
                <Input
                  id="name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="My Awesome Project"
                  className="bg-slate-950 border-slate-800 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">Project Type</Label>
                <div className="grid gap-3 sm:grid-cols-2 mt-2">
                  <button
                    onClick={() => setProjectType("webhook")}
                    className={`p-4 rounded-lg border text-left ${
                      projectType === "webhook"
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-slate-800 bg-slate-950"
                    }`}
                  >
                    <p className="font-medium text-white">Webhook</p>
                    <p className="text-sm text-slate-400">Receive and forward webhooks</p>
                  </button>
                  <button
                    onClick={() => setProjectType("api")}
                    className={`p-4 rounded-lg border text-left ${
                      projectType === "api"
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-slate-800 bg-slate-950"
                    }`}
                  >
                    <p className="font-medium text-white">API Monitor</p>
                    <p className="text-sm text-slate-400">Monitor API health</p>
                  </button>
                </div>
              </div>
              <Button
                onClick={() => setStep(2)}
                disabled={!projectName}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <span className="text-3xl">✓</span>
              </div>
              <h3 className="text-xl font-semibold text-white">You're all set!</h3>
              <p className="text-slate-400">Your project has been created successfully.</p>
              <Button onClick={handleComplete} className="w-full bg-blue-600 hover:bg-blue-700">
                Go to Dashboard
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
