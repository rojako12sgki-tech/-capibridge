import Link from "next/link";

export function Hero() {
  return (
    <section className="surface-grid flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-3xl text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Reliable integrations start here
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
          Webhook recovery, API monitoring, and contract change detection for
          engineering teams.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500"
            href="/signup"
          >
            Get started
          </Link>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-700 px-5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            href="/pricing"
          >
            View pricing
          </Link>
        </div>
      </div>
    </section>
  );
}
