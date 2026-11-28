import type { Env } from "../types/env";
import * as schema from "./schema";
import { drizzle } from "drizzle-orm/d1";

let cachedDb: any = null;
let cachedDatabase: D1Database | null = null;

function resolveDatabase(env?: Partial<Env>): D1Database | undefined {
  if (env?.DATABASE) {
    return env.DATABASE as D1Database;
  }
  if ((globalThis as any).DATABASE) {
    return (globalThis as any).DATABASE as D1Database;
  }
  if ((globalThis as any).env?.DATABASE) {
    return (globalThis as any).env.DATABASE as D1Database;
  }
  if ((process.env as any)?.DATABASE) {
    return (process.env as any).DATABASE as unknown as D1Database;
  }
  return undefined;
}

export async function getDb(envOverride?: Partial<Env>) {
  let database = resolveDatabase(envOverride);

  if (!database) {
    try {
      const { getCloudflareContext } = await import("@opennextjs/cloudflare");
      const ctx = await getCloudflareContext({ async: true });
      if (ctx?.env?.DATABASE) {
        database = ctx.env.DATABASE as unknown as D1Database;
      }
    } catch {
      // Fallback if not running inside Cloudflare runtime
    }
  }

  if (!database) {
    if (cachedDb) return cachedDb;
    console.warn("[DB] Cloudflare D1 binding not found. Running in fallback mode.");
    cachedDb = {
      select: () => ({ from: () => ({ where: () => ({ limit: () => Promise.resolve([]) }) }) }),
      insert: () => ({ values: () => ({ returning: () => Promise.resolve([{ id: "fallback_id" }]) }) }),
      update: () => ({ set: () => ({ where: () => ({ returning: () => Promise.resolve([]) }) }) }),
      delete: () => ({ where: () => Promise.resolve() }),
    };
    return cachedDb;
  }

  if (cachedDb && cachedDatabase === database) {
    return cachedDb;
  }

  cachedDb = drizzle(database, { schema });
  cachedDatabase = database;
  return cachedDb;
}

export function createDb(env?: Partial<Env>) {
  let database = resolveDatabase(env);

  if (!database) {
    try {
      // Attempt synchronous extraction from opennext context if available
      const g = globalThis as any;
      if (g.__cloudflareContext?.env?.DATABASE) {
        database = g.__cloudflareContext.env.DATABASE;
      }
    } catch {
      // No sync context
    }
  }

  if (!database) {
    if (cachedDb) return cachedDb;
    console.warn("[DB] Cloudflare D1 binding not passed to createDb. Using fallback.");
    return {
      select: () => ({ from: () => ({ where: () => ({ limit: () => Promise.resolve([]) }) }) }),
      insert: () => ({ values: () => ({ returning: () => Promise.resolve([{ id: "fallback_id" }]) }) }),
      update: () => ({ set: () => ({ where: () => ({ returning: () => Promise.resolve([]) }) }) }),
      delete: () => ({ where: () => Promise.resolve() }),
    };
  }

  if (cachedDb && cachedDatabase === database) return cachedDb;
  cachedDb = drizzle(database, { schema });
  cachedDatabase = database;
  return cachedDb;
}

export type Db = ReturnType<typeof createDb>;
