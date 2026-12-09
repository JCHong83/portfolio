import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { db } from "@/server/db";
import { projects } from "@/server/db/schema";
import { Badge, ButtonLink, Card, Empty, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const rows = await db
    .select({ id: projects.id, title: projects.title, status: projects.status, featured: projects.featured, sortOrder: projects.sortOrder, sector: projects.sector, cover: projects.coverImage })
    .from(projects)
    .orderBy(asc(projects.sortOrder), desc(projects.createdAt));

  return (
    <>
      <PageHeader title="Projects" description="Portfolio and case studies, in the order shown on the site." actions={<ButtonLink href="/admin/projects/new">New project</ButtonLink>} />
      <Card>
        {rows.length === 0 ? (
          <Empty>No projects yet.</Empty>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {rows.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/projects/${p.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-zinc-50">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                  {p.cover ? <img src={p.cover.url} alt="" className="h-10 w-16 shrink-0 rounded bg-zinc-100 object-cover" /> : <span className="h-10 w-16 shrink-0 rounded bg-zinc-100" />}
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{p.title.it || "(untitled)"}</span>
                    <span className="block truncate text-xs text-zinc-500">
                      {p.sector.it || "—"}
                      {!p.title.en && " · English missing"}
                    </span>
                  </span>
                  <span className="ml-auto flex shrink-0 items-center gap-2">
                    {p.featured && <span className="text-xs text-zinc-500">★ Featured</span>}
                    <Badge value={p.status} />
                    <span className="w-8 text-right text-xs text-zinc-400">#{p.sortOrder}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
