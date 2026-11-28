export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 font-sans p-8 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold font-mono">Terms of Service</h1>
      <p className="text-zinc-400 text-sm leading-relaxed">
        CapiBridge provides high-availability server-side webhook ingestion, HMAC validation, and client-side sanitized Meta Conversions API (CAPI) relaying.
      </p>
      <div className="p-4 bg-[#0e0e13] border border-[#1f1f28] rounded-lg text-xs font-mono text-zinc-400">
        Zero-Data-Loss & Zero-PII Guarantee: Inbound webhooks are guaranteed delivery via full-jitter exponential backoff, while CAPI conversion events undergo strict in-memory SHA-256 sanitization before external relaying.
      </div>
    </div>
  );
}
