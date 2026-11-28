"use client";

import { useEffect, useState } from "react";

interface Session {
  id: string;
  userAgent: string | null;
  lastActiveAt: string;
}

export default function SessionsSettingsPage() {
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
    return (
      <main className="surface-grid flex min-h-screen items-center justify-center px-4">
        <p className="text-slate-300">Loading sessions…</p>
      </main>
    );
  }

  return (
    <main className="surface-grid flex min-h-screen flex-col px-4">
      <header className="flex items-center justify-between border-b border-slate-800 py-4">
        <h1 className="text-xl font-bold text-white">Active sessions</h1>
        <button
          onClick={handleSignOutAll}
          className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-500"
        >
          Sign out from all
        </button>
      </header>

      <section className="mx-auto mt-8 w-full max-w-3xl">
        <div className="glass-panel rounded-xl p-6">
          {sessions.length === 0 ? (
            <p className="text-sm text-slate-400">No active sessions</p>
          ) : (
            <ul className="space-y-3">
              {sessions.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {s.userAgent ? s.userAgent.split(" ")[0] : "Unknown device"}
                    </p>
                    <p className="text-xs text-slate-500">
                      Last active: {new Date(s.lastActiveAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                    onClick={() => alert("Sign out single session (placeholder)")}
                  >
                    Sign out
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
