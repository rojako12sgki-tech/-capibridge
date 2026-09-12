"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  return (
    <main className="surface-grid flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950/80 p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Verify your email</h1>
        <p className="mt-2 text-sm text-slate-400">
          {token
            ? "Your email is being verified…"
            : "Check your inbox for the verification link."}
        </p>
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading…
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
