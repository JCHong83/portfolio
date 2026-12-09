import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const BADGE: Record<string, string> = {
  published: "bg-green-100 text-green-800",
  draft: "bg-zinc-200 text-zinc-700",
  new: "bg-accent text-brand-black",
  read: "bg-zinc-200 text-zinc-700",
  archived: "bg-zinc-100 text-zinc-500",
};

export function Badge({ value }: { value: string }) {
  return <span className={cn("inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize", BADGE[value] ?? BADGE.draft)}>{value}</span>;
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-zinc-200 bg-white", className)}>{children}</div>;
}

/** Card section for grouping form fields. */
export function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 md:p-6">
      <h2 className="mb-5 text-sm font-semibold tracking-wide text-zinc-500 uppercase">{title}</h2>
      <div className="space-y-5">{children}</div>
    </Card>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-zinc-500">{children}</p>;
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" }) {
  return (
    <Link href={href} className={cn("admin-btn", variant === "primary" ? "admin-btn-primary" : "admin-btn-secondary")}>
      {children}
    </Link>
  );
}

const dateFmt = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });
const dayFmt = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "short", year: "numeric", timeZone: "Europe/Rome" });

export const formatDateTime = (d: Date) => dateFmt.format(d);
export const formatDate = (d: Date) => dayFmt.format(d);
