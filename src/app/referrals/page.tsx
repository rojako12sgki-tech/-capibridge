import { readJson } from "@/lib/http/read-json";
﻿"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface ReferralStats {
  link: string;
  clicks: number;
  signups: number;
  activated: number;
  paidSubscriptions: number;
  creditsEarned: number;
  creditsUsed: number;
  creditsPending: number;
}

export default function ReferralsPage() {
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const res = await fetch("/api/referrals");
      if (res.ok) {
        const data = await readJson<{ stats: ReferralStats }>(res);
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load referrals:", err);
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (stats?.link) {
      await navigator.clipboard.writeText(stats.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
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
        <div>
          <h1 className="text-3xl font-bold text-white">Referrals & Rewards</h1>
          <p className="text-slate-400 mt-1">Earn credits by inviting friends</p>
        </div>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Your Referral Link</CardTitle>
            <CardDescription className="text-slate-400">
              Share this link and earn credits when friends sign up
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                value={stats?.link || ""}
                readOnly
                className="bg-slate-950 border-slate-800 text-white flex-1"
              />
              <Button onClick={copyLink} className="bg-blue-600 hover:bg-blue-700">
                {copied ? "Copied!" : "Copy Link"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Clicks</CardDescription>
              <CardTitle className="text-3xl text-white">{stats?.clicks || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Signups</CardDescription>
              <CardTitle className="text-3xl text-white">{stats?.signups || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Activated</CardDescription>
              <CardTitle className="text-3xl text-green-400">{stats?.activated || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Credits Earned</CardDescription>
              <CardTitle className="text-3xl text-blue-400">{stats?.creditsEarned || 0}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">How it works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-slate-400">
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">1</div>
                <div>
                  <p className="font-medium text-white">Share your link</p>
                  <p className="text-sm">Send your referral link to friends and colleagues</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">2</div>
                <div>
                  <p className="font-medium text-white">They sign up</p>
                  <p className="text-sm">When they create an account, you get credit</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">3</div>
                <div>
                  <p className="font-medium text-white">Earn rewards</p>
                  <p className="text-sm">Get credits when they activate their first integration</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
