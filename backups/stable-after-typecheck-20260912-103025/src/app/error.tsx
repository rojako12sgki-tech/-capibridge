"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("application_error", {
      message: error.message,
      digest: error.digest
    });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <section className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <p className="text-sm font-semibold text-red-300">Application error</p>
        <h1 className="mt-2 text-2xl font-bold text-white">
          Something did not load correctly.
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Your data has not been changed. Try again, or return to the homepage.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            onClick={reset}
            type="button"
          >
            Try again
          </button>
          <a
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            href="/"
          >
            Go home
          </a>
        </div>
      </section>
    </main>
  );
}
