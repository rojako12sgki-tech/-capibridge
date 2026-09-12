import Link from "next/link";

export default function NotFound() {
  return (
    <main className="surface-grid flex min-h-screen items-center justify-center px-4">
      <section className="max-w-md rounded-2xl border border-slate-800 bg-slate-950/80 p-8 text-center">
        <p className="text-sm font-semibold text-blue-300">404</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          The page you requested does not exist or may have moved.
        </p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500"
          href="/"
        >
          Return to Capibridge
        </Link>
      </section>
    </main>
  );
}
