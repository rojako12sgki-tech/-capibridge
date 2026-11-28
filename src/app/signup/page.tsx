"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planParam = searchParams.get("plan");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const planInfo = planParam === "pro" 
    ? { title: "Production Pro", price: "$29/mo", badge: "40% Market Discount Active", trial: "14-day free trial included" }
    : planParam === "growth"
    ? { title: "Growth Scale", price: "$89/mo", badge: "40% Enterprise Discount Active", trial: "14-day free trial included" }
    : { title: "Developer Tier", price: "$0/mo", badge: "Free Forever", trial: "No credit card required" };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!agreeTerms) {
      setError("You must agree to the Terms of Service and Privacy Policy to proceed.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const csrfRes = await fetch("/api/csrf");
      const { token: csrfToken } = await csrfRes.json() as { token: string };

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken
        },
        body: JSON.stringify({ name, email, password, plan: planParam || "developer" })
      });

      const data = await res.json() as Record<string, any>;

      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to create account");
      }

      router.push("/onboarding");
    } catch (err: any) {
      setError(err.message || "Something went wrong during signup.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-slate-800 bg-slate-900/80 shadow-2xl backdrop-blur-md">
      <CardHeader className="space-y-1 pb-4">
        {planParam && (
          <div className="mb-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-300 flex items-center justify-between">
            <div>
              <span className="font-bold text-white">{planInfo.title}</span> ({planInfo.price})
              <div className="text-[11px] text-slate-400 mt-0.5">{planInfo.trial}</div>
            </div>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
              {planInfo.badge}
            </span>
          </div>
        )}
        <CardTitle className="text-2xl font-bold tracking-tight text-white">Create your developer account</CardTitle>
        <CardDescription className="text-slate-400 text-xs sm:text-sm">
          Get high-throughput webhook relays, schema verification, and dead-letter queues.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400 font-medium">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs font-semibold text-slate-300">Full Name</Label>
            <Input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Morgan"
              className="border-slate-800 bg-slate-950/80 text-white placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold text-slate-300">Work Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="developer@company.com"
              className="border-slate-800 bg-slate-950/80 text-white placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold text-slate-300">Password</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="border-slate-800 bg-slate-950/80 text-white placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
            <p className="text-[11px] text-slate-500">Minimum 8 characters with letters & numbers</p>
          </div>

          {/* Legal Compliance Checkbox */}
          <div className="flex items-start space-x-2 pt-1">
            <input
              id="terms"
              type="checkbox"
              required
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900 cursor-pointer"
            />
            <label htmlFor="terms" className="text-xs text-slate-400 leading-tight cursor-pointer">
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and acknowledge the{" "}
              <Link href="/privacy" target="_blank" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
                Privacy Policy
              </Link>.
            </label>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 font-semibold text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/30 transition-all cursor-pointer py-2.5"
          >
            {loading ? "Creating Account..." : "Create Free Account"}
          </Button>

          <p className="text-center text-xs text-slate-400 pt-2">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-indigo-400 hover:text-indigo-300 underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

export default function SignupPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 selection:bg-indigo-500 selection:text-white">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-mono font-bold shadow-lg shadow-indigo-600/30">
              CB
            </div>
            <span className="text-xl font-bold tracking-tight text-white">CapiBridge</span>
          </Link>
        </div>
        <Suspense fallback={<div className="text-center text-slate-400 text-sm">Loading signup form...</div>}>
          <SignupForm />
        </Suspense>
      </div>
    </main>
  );
}
