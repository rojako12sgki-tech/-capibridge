export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 font-sans p-8 max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold font-mono">Privacy Policy</h1>
      <p className="text-zinc-400 text-sm leading-relaxed">
        CapiBridge operates under a strict Zero-Permanent-Storage architecture. Payload headers and signatures are processed in volatile memory for routing, and personal identifiable parameters (such as email or phone numbers) are permanently hashed using SHA-256 protocols before being relayed to ad network APIs.
      </p>
    </div>
  );
}
