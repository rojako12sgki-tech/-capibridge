"use client";

import { useState } from "react";
import Link from "next/link";
import { getCsrfToken } from "../../lib/csrf-client";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Alert } from "../ui/alert";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      const token = await getCsrfToken();

      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": token
        },
        body: JSON.stringify({ email })
      });

      const data = await res.json() as { error?: string; user?: { name: string; email: string }; ok?: boolean };

      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {error && <Alert variant="error">{error}</Alert>}
      {success && (
        <Alert variant="success">
          If an account exists, you will receive a reset link shortly.
        </Alert>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-300">
          Email
        </label>
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Sending…" : "Send reset link"}
      </Button>

      <p className="text-center text-sm text-slate-400">
        Back to{" "}
        <Link className="text-blue-400 hover:text-blue-300" href="/login">
          Sign in
        </Link>
      </p>
    </form>
  );
}
