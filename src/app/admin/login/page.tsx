import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/server/auth/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };
// Reads the session cookie; never pre-render.
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const configured = !!process.env.ADMIN_PASSWORD_HASH && !!process.env.ADMIN_SESSION_SECRET;
  if (configured && (await isAdmin())) redirect("/admin");
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="mb-6 text-xl font-black tracking-tighter uppercase">
          JC <span className="text-zinc-400">&amp; Co.</span> <span className="ml-1 text-sm font-medium tracking-normal text-zinc-500 normal-case">Admin</span>
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
