import "server-only";
import { and, count, eq, gt, lt } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/server/db";
import { loginAttempts } from "@/server/db/schema";

/**
 * Failed logins are stored in Postgres rather than in memory, because on
 * Vercel each request can hit a different serverless instance.
 */
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 5;
/** Cap across all IPs, against attempts spread over many addresses. */
const MAX_TOTAL = 50;

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function isLoginBlocked(ip: string): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MS);
  const [[perIp], [total]] = await Promise.all([
    db.select({ n: count() }).from(loginAttempts).where(and(eq(loginAttempts.ip, ip), gt(loginAttempts.createdAt, since))),
    db.select({ n: count() }).from(loginAttempts).where(gt(loginAttempts.createdAt, since)),
  ]);
  return perIp.n >= MAX_PER_IP || total.n >= MAX_TOTAL;
}

export async function recordFailedLogin(ip: string): Promise<void> {
  await db.insert(loginAttempts).values({ ip });
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
}

export async function clearFailedLogins(ip: string): Promise<void> {
  await db.delete(loginAttempts).where(eq(loginAttempts.ip, ip));
}
