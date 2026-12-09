"use server";

import { redirect } from "next/navigation";
import { verifyPassword } from "@/server/auth/password";
import { clearFailedLogins, clientIp, isLoginBlocked, recordFailedLogin } from "@/server/auth/rate-limit";
import { startSession } from "@/server/auth/session";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash || !process.env.ADMIN_SESSION_SECRET) {
    return { error: "Login is not configured: set ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET (npm run admin:password)." };
  }

  const ip = await clientIp();
  if (await isLoginBlocked(ip)) {
    return { error: "Too many attempts. Wait 15 minutes and try again." };
  }

  const password = String(fd.get("password") ?? "").slice(0, 200);
  if (!password || !(await verifyPassword(password, hash))) {
    await recordFailedLogin(ip);
    return { error: "Wrong password." };
  }

  await clearFailedLogins(ip);
  await startSession();
  redirect("/admin");
}
