export interface Env {
  DATABASE: D1Database;
  BUCKET?: R2Bucket;
  CACHE_KV?: KVNamespace;
  NODE_ENV: string;
  BASE_URL: string;
  RESEND_API_KEY: string;
  SESSION_SECRET: string;
  CSRF_SECRET: string;
  CLOUDPAYA_API_KEY?: string;
  CLOUDPAYA_WEBHOOK_SECRET?: string;
  CLOUDPAYA_WEBHOOK_URL?: string;
}

export type { D1Database, R2Bucket, KVNamespace } from "@cloudflare/workers-types";
