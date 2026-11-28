import type { Env } from "@/types/env";

export function getCloudflareBindings(context: any): Env {
  const env = context?.env ?? context ?? {};

  return {
    DATABASE: env.DATABASE,
    BUCKET: env.BUCKET,
    CACHE_KV: env.CACHE_KV,
    NODE_ENV: env.NODE_ENV || "development",
    BASE_URL: env.BASE_URL || "http://localhost:3000",
    RESEND_API_KEY: env.RESEND_API_KEY || "",
    SESSION_SECRET: env.SESSION_SECRET || "",
    CSRF_SECRET: env.CSRF_SECRET || "",
  };
}
