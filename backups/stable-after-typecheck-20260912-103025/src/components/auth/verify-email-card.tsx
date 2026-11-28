"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Card } from "../ui/card";

function VerifyEmailCardContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  return (
    <Card>
      <h2 className="text-lg font-semibold text-white">Verify your email</h2>
      <p className="mt-2 text-sm text-slate-400">
        {token
          ? "Your email is being verified…"
          : "Check your inbox for the verification link."}
      </p>
    </Card>
  );
}

export function VerifyEmailCard() {
  return (
    <Suspense fallback={<div>Loading…</div>}>
      <VerifyEmailCardContent />
    </Suspense>
  );
}
