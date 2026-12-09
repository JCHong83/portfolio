import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import type { ServiceKey } from "@/lib/services";

// ---------------------------------------------------------------------------
// Shared JSON shapes
// ---------------------------------------------------------------------------

/** Text stored in both site languages. Empty string = not translated yet. */
export type Localized = { it: string; en: string };
export type LocalizedList = { it: string[]; en: string[] };

export type StoredImage = {
  url: string;
  width: number;
  height: number;
  alt: Localized;
};

export type Testimonial = {
  quote: Localized;
  author: string;
  role: Localized;
};

export type SocialLink = { name: string; url: string };

/** Starting prices in whole euros; null = "on request" / not shown. */
export type StartingPrices = {
  website: number | null;
  mobileApp: number | null;
  ecommerce: number | null;
  maintenanceMonthly: number | null;
};


const emptyLocalized = sql`'{"it":"","en":""}'::jsonb`;
const emptyLocalizedList = sql`'{"it":[],"en":[]}'::jsonb`;

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const publishStatus = pgEnum("publish_status", ["draft", "published"]);
export const inquiryStatus = pgEnum("inquiry_status", ["new", "read", "archived"]);

// ---------------------------------------------------------------------------
// Projects (portfolio / case studies)
// ---------------------------------------------------------------------------

export const projects = pgTable(
  "projects",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    status: publishStatus("status").notNull().default("draft"),

    title: jsonb("title").$type<Localized>().notNull().default(emptyLocalized),
    /** One or two sentences for cards and meta descriptions. */
    summary: jsonb("summary").$type<Localized>().notNull().default(emptyLocalized),
    /** Client's sector, e.g. "Barbiere" / "Barber shop". */
    sector: jsonb("sector").$type<Localized>().notNull().default(emptyLocalized),

    clientName: text("client_name"),
    city: text("city"),
    year: integer("year"),
    services: text("services").array().$type<ServiceKey[]>().notNull().default(sql`'{}'::text[]`),

    // Case-study body (Markdown)
    problem: jsonb("problem").$type<Localized>().notNull().default(emptyLocalized),
    solution: jsonb("solution").$type<Localized>().notNull().default(emptyLocalized),
    result: jsonb("result").$type<Localized>().notNull().default(emptyLocalized),
    features: jsonb("features").$type<LocalizedList>().notNull().default(emptyLocalizedList),

    liveUrl: text("live_url"),
    coverImage: jsonb("cover_image").$type<StoredImage>(),
    gallery: jsonb("gallery").$type<StoredImage[]>().notNull().default(sql`'[]'::jsonb`),
    testimonial: jsonb("testimonial").$type<Testimonial>(),

    featured: boolean("featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("projects_status_order_idx").on(t.status, t.sortOrder)],
);

// ---------------------------------------------------------------------------
// Blog posts
// ---------------------------------------------------------------------------

export const posts = pgTable(
  "posts",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    status: publishStatus("status").notNull().default("draft"),

    title: jsonb("title").$type<Localized>().notNull().default(emptyLocalized),
    excerpt: jsonb("excerpt").$type<Localized>().notNull().default(emptyLocalized),
    /** Markdown. A post with an empty English body is not listed in English. */
    body: jsonb("body").$type<Localized>().notNull().default(emptyLocalized),

    coverImage: jsonb("cover_image").$type<StoredImage>(),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("posts_status_published_idx").on(t.status, t.publishedAt)],
);

// ---------------------------------------------------------------------------
// Contact form submissions
// ---------------------------------------------------------------------------

export const inquiries = pgTable(
  "inquiries",
  {
    id: serial("id").primaryKey(),
    status: inquiryStatus("status").notNull().default("new"),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    service: text("service").notNull(),
    message: text("message").notNull(),
    locale: text("locale").notNull(),
    /** When the visitor accepted the privacy policy (GDPR record). */
    consentAt: timestamp("consent_at", { withTimezone: true }),
    /** Whether the notification email was delivered by Resend. */
    emailSent: boolean("email_sent").notNull().default(false),
    ...timestamps,
  },
  (t) => [index("inquiries_status_created_idx").on(t.status, t.createdAt)],
);

// ---------------------------------------------------------------------------
// Site settings (single row, id = 1)
// ---------------------------------------------------------------------------

export const settings = pgTable(
  "settings",
  {
    id: integer("id").primaryKey().default(1),
    email: text("email").notNull(),
    phone: text("phone"),
    /** International format without "+" or spaces, as wa.me expects, e.g. 393331234567. */
    whatsapp: text("whatsapp"),
    vatNumber: text("vat_number"),
    address: text("address"),
    city: text("city"),
    socials: jsonb("socials").$type<SocialLink[]>().notNull().default(sql`'[]'::jsonb`),
    startingPrices: jsonb("starting_prices")
      .$type<StartingPrices>()
      .notNull()
      .default(
        sql`'{"website":null,"mobileApp":null,"ecommerce":null,"maintenanceMonthly":null}'::jsonb`,
      ),
    updatedAt: timestamps.updatedAt,
  },
  (t) => [check("settings_single_row", sql`${t.id} = 1`)],
);

// ---------------------------------------------------------------------------
// Failed admin logins, for rate limiting (rows older than a day are pruned)
// ---------------------------------------------------------------------------

export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: serial("id").primaryKey(),
    ip: text("ip").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("login_attempts_ip_created_idx").on(t.ip, t.createdAt)],
);

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Inquiry = typeof inquiries.$inferSelect;
export type Settings = typeof settings.$inferSelect;
