"use client";

import React, { useState } from "react";
import { KeyRound, Copy, Check, Trash2, Plus, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface KeyItem {
  id: string;
  name: string;
  displayPrefix: string;
  created: string;
}

export function ApiKeysView() {
  const [keys, setKeys] = useState<KeyItem[]>([
    { id: "1", name: "Production Key", displayPrefix: "sk_live_9a2f...41e0", created: "2026-11-20" },
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newKeyPopup, setNewKeyPopup] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const createDummyKey = () => {
    const fakeRaw = `sk_live_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    const newEntry: KeyItem = {
      id: Date.now().toString(),
      name: "New Secret Key",
      displayPrefix: `${fakeRaw.slice(0, 12)}...${fakeRaw.slice(-4)}`,
      created: new Date().toISOString().split("T")[0],
    };
    setKeys([newEntry, ...keys]);
    setNewKeyPopup(fakeRaw);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">API Keys</h1>
          <p className="text-sm text-neutral-500 mt-1">Manage credentials for your applications and servers.</p>
        </div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={createDummyKey}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium shadow-sm hover:opacity-95 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Create New Key
        </motion.button>
      </div>

      <AnimatePresence>
        {newKeyPopup && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl space-y-2"
          >
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-medium text-sm">
              <AlertCircle className="w-4 h-4" />
              Save this key immediately. You won't be able to view it again.
            </div>
            <div className="flex items-center gap-2">
              <code className="bg-background px-3 py-1.5 rounded-lg border border-border text-sm flex-1 font-mono">
                {newKeyPopup}
              </code>
              <button
                onClick={() => handleCopy(newKeyPopup, "new")}
                className="p-2 border border-border rounded-lg bg-background hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                {copiedId === "new" ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="border border-border rounded-xl overflow-hidden bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-50 dark:bg-neutral-900/50 border-b border-border text-neutral-500 font-medium">
            <tr>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Token</th>
              <th className="py-3 px-4">Created</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {keys.map((k) => (
              <tr key={k.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                <td className="py-3 px-4 font-medium">{k.name}</td>
                <td className="py-3 px-4 font-mono text-neutral-500">{k.displayPrefix}</td>
                <td className="py-3 px-4 text-neutral-500">{k.created}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button
                    onClick={() => handleCopy(k.displayPrefix, k.id)}
                    className="p-1.5 text-neutral-400 hover:text-foreground transition-colors"
                    title="Copy prefix"
                  >
                    {copiedId === k.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setKeys(keys.filter((item) => item.id !== k.id))}
                    className="p-1.5 text-neutral-400 hover:text-red-500 transition-colors"
                    title="Revoke key"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
