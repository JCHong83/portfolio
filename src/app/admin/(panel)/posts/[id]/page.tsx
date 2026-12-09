import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { posts } from "@/server/db/schema";
import { href } from "@/i18n/routes";
import { Badge, PageHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PostForm } from "../PostForm";
import { deletePost } from "../actions";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const post = await db.query.posts.findFirst({ where: eq(posts.id, id) });
  if (!post) notFound();
  const { created } = await searchParams;

  return (
    <>
      <Link href="/admin/posts" className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-900">
        ← Blog posts
      </Link>
      <PageHeader
        title={post.title.it || "(untitled)"}
        description={<Badge value={post.status} />}
        actions={
          post.status === "published" && (
            <a href={href("it", "blog", post.slug)} target="_blank" className="admin-btn admin-btn-secondary">
              View on site ↗
            </a>
          )
        }
      />
      {created && <p className="mb-6 rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">Post created.</p>}
      <PostForm id={post.id} post={post} />
      <div className="mt-12 border-t border-zinc-200 pt-6">
        <ConfirmButton action={deletePost.bind(null, post.id)} confirmText={`Delete "${post.title.it}"? This can't be undone.`}>
          Delete post
        </ConfirmButton>
      </div>
    </>
  );
}
