import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "jcnco_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/**
 * The signing key mixes in the password hash, so changing the admin password
 * (or ADMIN_SESSION_SECRET) logs out every existing session.
 */
function signingKey(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!secret || secret.length < 32) throw new Error("ADMIN_SESSION_SECRET must be set (32+ characters)");
  if (!hash) throw new Error("ADMIN_PASSWORD_HASH is not set");
  return `${secret}:${hash}`;
}

function sign(payload: string): string {
  return createHmac("sha256", signingKey()).update(payload).digest("base64url");
}

/** Cookie value: <expires-at-unix-seconds>.<hmac> */
function isValid(value: string | undefined): boolean {
  if (!value) return false;
  const [exp, mac] = value.split(".");
  if (!exp || !mac || !/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) return false;
  const expected = Buffer.from(sign(exp));
  const given = Buffer.from(mac);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function isAdmin(): Promise<boolean> {
  return isValid((await cookies()).get(COOKIE)?.value);
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function startSession(): Promise<void> {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: MAX_AGE,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
