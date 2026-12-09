// Creates the single settings row if it doesn't exist yet. Safe to run repeatedly.
// Usage: npm run db:seed
import { createDb } from "../src/server/db/client";
import { settings } from "../src/server/db/schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const { db, sql } = createDb(url, { max: 1 });

const inserted = await db
  .insert(settings)
  .values({ id: 1, email: "jc@jcnco.eu", city: "Milano" })
  .onConflictDoNothing()
  .returning({ id: settings.id });

console.log(inserted.length ? "Settings row created." : "Settings row already exists, unchanged.");
await sql.end();
