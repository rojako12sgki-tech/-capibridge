// Cloudflare Workers Types
export interface Env {
  DATABASE: D1Database;
  BUCKET?: R2Bucket;
  CACHE_KV?: KVNamespace;
  NODE_ENV: string;
  BASE_URL: string;
  RESEND_API_KEY: string;
  EMAIL_FROM?: string;
  SESSION_SECRET: string;
  CSRF_SECRET: string;
}

export type { D1Database, R2Bucket, KVNamespace } from "@cloudflare/workers-types";