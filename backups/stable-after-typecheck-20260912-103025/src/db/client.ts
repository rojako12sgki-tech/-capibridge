import type { Env } from "../types/env";
import * as schema from "./schema";

let cachedDb: any = null;
let cachedDatabase: D1Database | null = null;

export function createDb(env?: Partial<Env>) {
  const database =
    (env?.DATABASE as D1Database | undefined) ??
    ((globalThis as typeof globalThis & {
      env?: Partial<Env>;
    }).env?.DATABASE as D1Database | undefined);

  if (!database) {
    if (cachedDb) {
      return cachedDb;
    }

    console.warn("DATABASE not configured. Running in mock mode.");

    cachedDb = {
      select: () => ({
        from: () => ({
          where: () => ({
            limit: () => Promise.resolve([null]),
          }),
        }),
      }),
      insert: () => ({
        values: () => ({
          returning: () => Promise.resolve([{ id: "mock_id" }]),
        }),
      }),
      update: () => ({
        set: () => ({
          where: () => ({
            returning: () => Promise.resolve([null]),
          }),
        }),
      }),
      delete: () => ({
        where: () => Promise.resolve(),
      }),
    };

    return cachedDb;
  }

  if (cachedDb && cachedDatabase === database) {
    return cachedDb;
  }

  const { drizzle } = require("drizzle-orm/d1");
  cachedDb = drizzle(database, { schema });
  cachedDatabase = database;

  return cachedDb;
}

export type Db = ReturnType<typeof createDb>;
