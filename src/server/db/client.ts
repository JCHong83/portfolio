import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Creates a Drizzle client. Kept free of "server-only" so scripts
 * (seed, migration from Sanity) can reuse it outside Next.js.
 *
 * prepare: false keeps it compatible with Neon's pooled (PgBouncer) endpoint.
 */
export function createDb(url: string, options: { max?: number } = {}) {
  const sql = postgres(url, { prepare: false, max: options.max ?? 5 });
  return { db: drizzle(sql, { schema }), sql };
}

export type Db = ReturnType<typeof createDb>["db"];
