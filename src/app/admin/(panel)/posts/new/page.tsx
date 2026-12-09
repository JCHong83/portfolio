import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { PostForm, type PostInput } from "../PostForm";

export const metadata: Metadata = { title: "New post" };

const empty = { it: "", en: "" };
const blank: PostInput = { slug: "", status: "draft", title: empty, excerpt: empty, body: empty, coverImage: null, tags: [], publishedAt: null };

export default function NewPostPage() {
  return (
    <>
      <Link href="/admin/posts" className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-900">
        ← Blog posts
      </Link>
      <PageHeader title="New post" />
      <PostForm id={null} post={blank} />
    </>
  );
}
