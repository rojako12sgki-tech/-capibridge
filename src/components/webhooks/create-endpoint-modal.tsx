"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Modal } from "../ui/modal";

interface CreateEndpointModalProps {
  projectId: string;
  onSuccess?: () => void;
  onClose: () => void;
}

export function CreateEndpointModal({ projectId, onSuccess, onClose }: CreateEndpointModalProps) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const csrfRes = await fetch("/api/csrf");
      const { token } = await csrfRes.json() as { token: string };

      const res = await fetch("/api/webhooks/endpoints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": token
        },
        body: JSON.stringify({
          projectId,
          name,
          url,
          secret: secret || undefined
        })
      });

      if (!res.ok) {
        const data = await res.json() as Record<string, any>;
        throw new Error(data.error || "Failed to create endpoint");
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create endpoint");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Create Webhook Endpoint">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Stripe Payments"
            required
            className="bg-slate-900 border-slate-700"
          />
        </div>

        <div>
          <Label htmlFor="url">URL</Label>
          <Input
            id="url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://your-domain.com/webhook"
            required
            className="bg-slate-900 border-slate-700"
          />
        </div>

        <div>
          <Label htmlFor="secret">Signing Secret (optional)</Label>
          <Input
            id="secret"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="Leave empty to auto-generate"
            className="bg-slate-900 border-slate-700"
          />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Endpoint"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
