import type { Env } from "../types/env";
import * as schema from "./schema";

let cachedDb: any = null;

export function createDb(env?: Partial<Env>) {
  if (cachedDb) return cachedDb;

  const database = (env?.DATABASE as D1Database) ?? (globalThis as any).env?.DATABASE;

  if (!database) {
    console.warn("DATABASE not configured. Running in mock mode.");
    cachedDb = {
      select: () => ({ from: () => ({ where: () => ({ limit: () => Promise.resolve([null]) }) }) }),
      insert: () => ({ values: () => ({ returning: () => Promise.resolve([{ id: "mock_id" }]) }) }),
      update: () => ({ set: () => ({ where: () => ({ returning: () => Promise.resolve([null]) }) }) }),
      delete: () => ({ where: () => Promise.resolve() })
    };
    return cachedDb;
  }

  const { drizzle } = require("drizzle-orm/d1");
  cachedDb = drizzle(database, { schema });
  return cachedDb;
}

export type Db = ReturnType<typeof createDb>;
