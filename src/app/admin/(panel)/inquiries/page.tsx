import type { Metadata } from "next";
import Link from "next/link";
import { desc, inArray } from "drizzle-orm";
import { db } from "@/server/db";
import { inquiries } from "@/server/db/schema";
import { Badge, Card, Empty, PageHeader, formatDateTime } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inquiries" };

const TABS = [
  { key: "inbox", label: "Inbox" },
  { key: "new", label: "New" },
  { key: "archived", label: "Archived" },
] as const;

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  const { view } = await searchParams;
  const tab = TABS.find((t) => t.key === view)?.key ?? "inbox";

  const statuses = tab === "new" ? ["new" as const] : tab === "archived" ? ["archived" as const] : ["new" as const, "read" as const];
  const rows = await db
    .select()
    .from(inquiries)
    .where(inArray(inquiries.status, statuses))
    .orderBy(desc(inquiries.createdAt))
    .limit(200);

  return (
    <>
      <PageHeader title="Inquiries" description="Messages sent through the contact form." />
      <div className="mb-4 flex gap-1">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === "inbox" ? "/admin/inquiries" : `/admin/inquiries?view=${t.key}`}
            className={cn("rounded-md px-3 py-1.5 text-sm font-medium", tab === t.key ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-200")}
          >
            {t.label}
          </Link>
        ))}
      </div>
      <Card>
        {rows.length === 0 ? (
          <Empty>Nothing here.</Empty>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {rows.map((q) => (
              <li key={q.id}>
                <Link href={`/admin/inquiries/${q.id}`} className="block px-5 py-4 hover:bg-zinc-50">
                  <div className="flex items-center gap-3">
                    <Badge value={q.status} />
                    <span className={cn("truncate", q.status === "new" ? "font-semibold" : "font-medium")}>{q.name}</span>
                    <span className="truncate text-sm text-zinc-500">{q.email}</span>
                    <span className="ml-auto shrink-0 text-xs text-zinc-500">{formatDateTime(q.createdAt)}</span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-zinc-600">{q.message}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
