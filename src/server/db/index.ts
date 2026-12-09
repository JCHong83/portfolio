import "server-only";
import { createDb, type Db } from "./client";

// One pool per process; in dev it lives on globalThis to survive hot reloads.
const globalForDb = globalThis as unknown as { jcncoDb?: Db };
let instance: Db | undefined = globalForDb.jcncoDb;

function getDb(): Db {
  if (instance) return instance;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  instance = createDb(url).db;
  if (process.env.NODE_ENV !== "production") globalForDb.jcncoDb = instance;
  return instance;
}

/** Connects on first use, so importing this module never fails a build by itself. */
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    return Reflect.get(getDb(), prop);
  },
});
