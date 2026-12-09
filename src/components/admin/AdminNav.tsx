"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/server/admin/actions";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/posts", label: "Blog posts" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminNav({ newInquiries }: { newInquiries: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  return (
    <aside className="sticky top-0 z-20 border-b border-zinc-200 bg-white md:h-screen md:w-56 md:shrink-0 md:border-r md:border-b-0">
      <div className="flex h-14 items-center justify-between px-4 md:h-auto md:py-6">
        <Link href="/admin" className="text-lg font-black tracking-tighter uppercase">
          JC <span className="text-zinc-400">&amp; Co.</span>
        </Link>
        <button type="button" className="admin-btn admin-btn-secondary md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
          Menu{newInquiries > 0 && <span className="size-2 rounded-full bg-accent" aria-label={`${newInquiries} new inquiries`} />}
        </button>
      </div>
      <nav className={cn("flex-col gap-1 px-3 pb-4 md:flex", open ? "flex" : "hidden")}>
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            aria-current={active(l.href) ? "page" : undefined}
            className={cn(
              "flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition",
              active(l.href) ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100",
            )}
          >
            {l.label}
            {l.href === "/admin/inquiries" && newInquiries > 0 && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-brand-black">{newInquiries}</span>
            )}
          </Link>
        ))}
        <hr className="my-2 border-zinc-200" />
        <a href="/" target="_blank" className="rounded-md px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100">
          View site ↗
        </a>
        <form action={logout}>
          <button type="submit" className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-600 hover:bg-zinc-100">
            Sign out
          </button>
        </form>
      </nav>
    </aside>
  );
}
