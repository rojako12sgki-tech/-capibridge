import { createDb, type Db } from "../db/client";

export const db: Db = createDb();
export { createDb };
export type { Db };
