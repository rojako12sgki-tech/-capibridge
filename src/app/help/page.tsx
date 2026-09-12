export default function HelpPage() {
  return (
    <main className="surface-grid flex min-h-screen flex-col px-4">
      <header className="border-b border-slate-800 py-4">
        <h1 className="text-xl font-bold text-white">Help center</h1>
      </header>

      <section className="mx-auto mt-8 w-full max-w-3xl">
        <div className="glass-panel rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white">
            How can we help?
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Documentation and guides are coming soon. For now, contact us at{" "}
            <a className="text-blue-400 hover:underline" href="mailto:support@capibridge.fyi">
              support@capibridge.fyi
            </a>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
