"use client";

import { useEffect, useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";

interface Session {
  id: string;
  userAgent: string | null;
  lastActiveAt: string;
}

export function SessionsList() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Placeholder: load sessions from API
    setTimeout(() => {
      setSessions([
        {
          id: "1",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          lastActiveAt: new Date().toISOString()
        }
      ]);
      setLoading(false);
    }, 500);
  }, []);

  async function handleSignOutAll() {
    // Placeholder: call /api/auth/logout-all
    alert("Signed out from all devices (placeholder)");
  }

  if (loading) {
    return <p className="text-slate-300">Loading sessions…</p>;
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-white">Active sessions</h3>
        <Button variant="danger" onClick={handleSignOutAll}>
          Sign out from all
        </Button>
      </div>

      {sessions.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">No active sessions</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium text-slate-200">
                  {s.userAgent ? s.userAgent.split(" ")[0] : "Unknown device"}
                </p>
                <p className="text-xs text-slate-500">
                  Last active: {new Date(s.lastActiveAt).toLocaleString()}
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={() => alert("Sign out single session (placeholder)")}
              >
                Sign out
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
