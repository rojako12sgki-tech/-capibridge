"use client";

import { useState, useEffect } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Alert } from "../ui/alert";

export function ProfileForm() {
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
    return <p className="text-slate-300">Loading profile…</p>;
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {error && <Alert variant="error">{error}</Alert>}
      {success && (
        <Alert variant="success">Profile updated successfully</Alert>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-300">
          Name
        </label>
        <Input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300">
          Email
        </label>
        <Input type="email" disabled value={email} />
      </div>

      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

