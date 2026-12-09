"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { posts, type NewPost } from "@/server/db/schema";
import { TAGS } from "@/server/content";
import { images, isUniqueViolation, loc, SLUG_RE, str, type FormState } from "@/server/admin/form";

/** <input type="date"> value → noon in Italy, so the day never shifts with time zones. */
function parseDate(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T12:00:00+01:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function savePost(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};

  const slug = str(fd, "slug", 100);
  if (!SLUG_RE.test(slug)) errors.slug = "Lowercase letters, numbers and dashes only.";

  const title = loc(fd, "title", 200);
  const body = loc(fd, "body", 100_000);
  const status = str(fd, "status") === "published" ? "published" : "draft";
  if (!title.it) errors["title.it"] = "The Italian title is required.";
  if (status === "published" && !body.it) errors["body.it"] = "Write the Italian text before publishing.";
  if (title.en && !body.en) errors["body.en"] = "Add the English text, or clear the English title to keep the post Italian-only.";

  const dateRaw = str(fd, "publishedAt", 20);
  const date = dateRaw ? parseDate(dateRaw) : null;
  if (dateRaw && !date) errors.publishedAt = "Invalid date.";

  if (Object.keys(errors).length) return { status: "error", errors };

  const values: NewPost = {
    slug,
    status,
    title,
    excerpt: loc(fd, "excerpt", 500),
    body,
    coverImage: images(fd, "coverImage")[0] ?? null,
    tags: [...new Set(str(fd, "tags", 500).split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 10),
    publishedAt: date ?? (status === "published" ? new Date() : null),
  };

  let savedId = id;
  try {
    if (id === null) {
      const [row] = await db.insert(posts).values(values).returning({ id: posts.id });
      savedId = row.id;
    } else {
      const res = await db.update(posts).set(values).where(eq(posts.id, id)).returning({ id: posts.id });
      if (!res.length) return { status: "error", message: "This post no longer exists." };
    }
  } catch (e) {
    if (isUniqueViolation(e)) return { status: "error", errors: { slug: "Another post already uses this URL." } };
    throw e;
  }

  updateTag(TAGS.posts);
  if (id === null) redirect(`/admin/posts/${savedId}?created=1`);
  return { status: "success", message: status === "published" ? "Saved and published." : "Saved as draft." };
}

export async function deletePost(id: number): Promise<void> {
  await requireAdmin();
  await db.delete(posts).where(eq(posts.id, id));
  updateTag(TAGS.posts);
  redirect("/admin/posts");
}
