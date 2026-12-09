import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { posts, projects, settings, type Settings } from "./db/schema";

/**
 * Read layer for public pages. Every query is cached and tagged; admin
 * actions call revalidateTag(...) with these tags so only affected pages
 * are rebuilt, and visitors never wait on the database.
 */
export const TAGS = {
  settings: "settings",
  projects: "projects",
  posts: "posts",
} as const;

const DEFAULT_SETTINGS: Settings = {
  id: 1,
  email: "jc@jcnco.eu",
  phone: null,
  whatsapp: null,
  vatNumber: null,
  address: null,
  city: "Milano",
  socials: [],
  startingPrices: { website: null, mobileApp: null, ecommerce: null, maintenanceMonthly: null },
  updatedAt: new Date(0),
};

export const getSettings = unstable_cache(
  async (): Promise<Settings> => {
    const row = await db.query.settings.findFirst({ where: eq(settings.id, 1) });
    return row ?? DEFAULT_SETTINGS;
  },
  ["settings"],
  { tags: [TAGS.settings] },
);

export const getPublishedProjects = unstable_cache(
  async () =>
    db
      .select()
      .from(projects)
      .where(eq(projects.status, "published"))
      .orderBy(asc(projects.sortOrder), desc(projects.publishedAt)),
  ["projects:published"],
  { tags: [TAGS.projects] },
);

export const getProjectBySlug = unstable_cache(
  async (slug: string) =>
    (await db.query.projects.findFirst({
      where: and(eq(projects.slug, slug), eq(projects.status, "published")),
    })) ?? null,
  ["projects:by-slug"],
  { tags: [TAGS.projects] },
);

export const getPublishedPosts = unstable_cache(
  async () =>
    db
      .select()
      .from(posts)
      .where(eq(posts.status, "published"))
      .orderBy(desc(posts.publishedAt)),
  ["posts:published"],
  { tags: [TAGS.posts] },
);

export const getPostBySlug = unstable_cache(
  async (slug: string) =>
    (await db.query.posts.findFirst({
      where: and(eq(posts.slug, slug), eq(posts.status, "published")),
    })) ?? null,
  ["posts:by-slug"],
  { tags: [TAGS.posts] },
);
