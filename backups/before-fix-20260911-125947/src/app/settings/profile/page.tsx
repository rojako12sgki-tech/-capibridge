"use client";

import { useState, useEffect } from "react";

export default function ProfileSettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/user/profile");
        const data = await res.json() as { error?: string; user?: { name: string; email: string }; ok?: boolean };
        if (!res.ok) throw new Error(data.error || "Failed to load profile");
        if (data.user) setName(data.user.name);
        if (data.user) setEmail(data.user.email);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    // Placeholder: implement profile update API
    setTimeout(() => {
      setSaving(false);
      setSuccess(true);
    }, 500);
  }

  if (loading) {
    return (
      <main className="surface-grid flex min-h-screen items-center justify-center px-4">
        <p className="text-slate-300">Loading profile…</p>
      </main>
    );
  }

  return (
    <main className="surface-grid flex min-h-screen flex-col px-4">
      <header className="flex items-center justify-between border-b border-slate-800 py-4">
        <h1 className="text-xl font-bold text-white">Profile settings</h1>
      </header>

      <section className="mx-auto mt-8 w-full max-w-xl">
        <div className="glass-panel rounded-xl p-6">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-lg border border-green-800 bg-green-950/40 px-4 py-3 text-sm text-green-200">
                Profile updated successfully
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300">
                Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300">
                Email
              </label>
              <input
                type="email"
                disabled
                value={email}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-400"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

