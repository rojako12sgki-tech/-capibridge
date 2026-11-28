"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type ErrorPageProps = {
  error?: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    if (error) {
      console.error("Error:", error);
    }
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <Card className="bg-slate-900/50 border-slate-800 max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto h-16 w-16 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
            <span className="text-3xl">!</span>
          </div>

          <CardTitle className="text-white text-2xl">
            Something went wrong
          </CardTitle>

          <CardDescription className="text-slate-400">
            We are sorry, but an unexpected error occurred.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="p-4 bg-slate-950 rounded-lg">
            <p className="text-sm text-red-400 font-mono">
              {error?.message || "An unexpected error occurred."}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={reset}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              Try Again
            </Button>

            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                window.location.href = "/";
              }}
            >
              Go Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
