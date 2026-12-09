"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { projects, type NewProject } from "@/server/db/schema";
import { TAGS } from "@/server/content";
import { SERVICE_KEYS, type ServiceKey } from "@/lib/services";
import { bool, images, isHttpUrl, isUniqueViolation, loc, locList, optInt, optStr, SLUG_RE, str, type FormState } from "@/server/admin/form";

export async function saveProject(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};

  const slug = str(fd, "slug", 100);
  if (!SLUG_RE.test(slug)) errors.slug = "Lowercase letters, numbers and dashes only, e.g. sito-web-barbiere.";

  const title = loc(fd, "title", 200);
  if (!title.it) errors["title.it"] = "The Italian title is required.";

  const year = optInt(fd, "year");
  if (str(fd, "year") && (year === null || year < 1990 || year > 2100)) errors.year = "Enter a year like 2025.";

  const liveUrl = optStr(fd, "liveUrl", 300);
  if (liveUrl && !isHttpUrl(liveUrl)) errors.liveUrl = "Use a full URL starting with https://.";

  const sortOrder = optInt(fd, "sortOrder") ?? 0;
  const status = str(fd, "status") === "published" ? "published" : "draft";

  const quote = loc(fd, "testimonial.quote", 1000);
  const author = str(fd, "testimonial.author", 120);
  if ((quote.it || quote.en) && !author) errors["testimonial.author"] = "Who said it?";

  if (Object.keys(errors).length) return { status: "error", errors };

  const values: NewProject = {
    slug,
    status,
    title,
    summary: loc(fd, "summary", 400),
    sector: loc(fd, "sector", 100),
    clientName: optStr(fd, "clientName", 120),
    city: optStr(fd, "city", 80),
    year,
    services: fd.getAll("services").filter((s): s is ServiceKey => (SERVICE_KEYS as readonly string[]).includes(String(s))),
    problem: loc(fd, "problem", 50_000),
    solution: loc(fd, "solution", 50_000),
    result: loc(fd, "result", 50_000),
    features: locList(fd, "features"),
    liveUrl,
    coverImage: images(fd, "coverImage")[0] ?? null,
    gallery: images(fd, "gallery"),
    testimonial: author ? { quote, author, role: loc(fd, "testimonial.role", 120) } : null,
    featured: bool(fd, "featured"),
    sortOrder,
  };

  let savedId = id;
  try {
    if (id === null) {
      const [row] = await db
        .insert(projects)
        .values({ ...values, publishedAt: status === "published" ? new Date() : null })
        .returning({ id: projects.id });
      savedId = row.id;
    } else {
      const current = await db.query.projects.findFirst({ where: eq(projects.id, id), columns: { publishedAt: true } });
      if (!current) return { status: "error", message: "This project no longer exists." };
      await db
        .update(projects)
        .set({ ...values, publishedAt: status === "published" ? (current.publishedAt ?? new Date()) : current.publishedAt })
        .where(eq(projects.id, id));
    }
  } catch (e) {
    if (isUniqueViolation(e)) return { status: "error", errors: { slug: "Another project already uses this URL." } };
    throw e;
  }

  updateTag(TAGS.projects);
  if (id === null) redirect(`/admin/projects/${savedId}?created=1`);
  return { status: "success", message: status === "published" ? "Saved and published." : "Saved as draft." };
}

export async function deleteProject(id: number): Promise<void> {
  await requireAdmin();
  await db.delete(projects).where(eq(projects.id, id));
  updateTag(TAGS.projects);
  redirect("/admin/projects");
}
