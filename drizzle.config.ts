import { defineConfig } from "drizzle-kit";

// Locally the URL comes from .env.local; on Vercel/CI from the environment.
try {
  process.loadEnvFile(".env.local");
} catch {}

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL },
  strict: true,
});
