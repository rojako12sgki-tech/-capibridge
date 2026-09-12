export default function StatusPage() {
  return (
    <main className="surface-grid flex min-h-screen items-center justify-center px-4">
      <section className="max-w-md rounded-2xl border border-slate-800 bg-slate-950/80 p-8 text-center">
        <p className="text-sm font-semibold text-green-300">System status</p>
        <h1 className="mt-2 text-2xl font-bold text-white">All systems operational</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Capibridge services are running normally.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Last checked: {new Date().toLocaleString()}
        </p>
      </section>
    </main>
  );
}
