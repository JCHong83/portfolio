import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { inquiries, posts, projects } from "@/server/db/schema";
import { Badge, Card, Empty, PageHeader, formatDateTime } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Dashboard" };

async function countBy(table: typeof projects | typeof posts) {
  const rows = await db.select({ status: table.status, n: count() }).from(table).groupBy(table.status);
  const get = (s: string) => rows.find((r) => r.status === s)?.n ?? 0;
  return { published: get("published"), draft: get("draft") };
}

export default async function Dashboard() {
  const [projectCounts, postCounts, [{ n: newCount }], recent] = await Promise.all([
    countBy(projects),
    countBy(posts),
    db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, "new")),
    db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(5),
  ]);

  const stats = [
    { label: "New inquiries", value: newCount, href: "/admin/inquiries" },
    { label: "Projects", value: projectCounts.published, sub: `${projectCounts.draft} draft`, href: "/admin/projects" },
    { label: "Blog posts", value: postCounts.published, sub: `${postCounts.draft} draft`, href: "/admin/posts" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="p-5 transition hover:border-zinc-400">
              <p className="text-sm text-zinc-500">{s.label}</p>
              <p className="mt-1 text-3xl font-bold">{s.value}</p>
              {s.sub && <p className="text-xs text-zinc-500">published · {s.sub}</p>}
            </Card>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 text-sm font-semibold tracking-wide text-zinc-500 uppercase">Latest inquiries</h2>
      <Card>
        {recent.length === 0 ? (
          <Empty>No inquiries yet. Messages from the contact form will appear here.</Empty>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {recent.map((q) => (
              <li key={q.id}>
                <Link href={`/admin/inquiries/${q.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-zinc-50">
                  <Badge value={q.status} />
                  <span className="truncate font-medium">{q.name}</span>
                  <span className="hidden truncate text-sm text-zinc-500 sm:inline">{q.message}</span>
                  <span className="ml-auto shrink-0 text-xs text-zinc-500">{formatDateTime(q.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
