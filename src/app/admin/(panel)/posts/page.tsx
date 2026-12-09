import type { Metadata } from "next";
import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { db } from "@/server/db";
import { posts } from "@/server/db/schema";
import { Badge, ButtonLink, Card, Empty, PageHeader, formatDate } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Blog posts" };

export default async function PostsPage() {
  const rows = await db
    .select({ id: posts.id, title: posts.title, status: posts.status, publishedAt: posts.publishedAt, hasEn: sql<boolean>`(${posts.body}->>'en') <> ''` })
    .from(posts)
    .orderBy(sql`${posts.publishedAt} desc nulls first`, desc(posts.createdAt));

  return (
    <>
      <PageHeader title="Blog posts" actions={<ButtonLink href="/admin/posts/new">New post</ButtonLink>} />
      <Card>
        {rows.length === 0 ? (
          <Empty>No posts yet.</Empty>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {rows.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/posts/${p.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-zinc-50">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{p.title.it || "(untitled)"}</span>
                    <span className="block text-xs text-zinc-500">
                      {p.publishedAt ? formatDate(p.publishedAt) : "Not published"}
                      {p.hasEn ? " · IT + EN" : " · Italian only"}
                    </span>
                  </span>
                  <span className="ml-auto shrink-0">
                    <Badge value={p.status} />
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
