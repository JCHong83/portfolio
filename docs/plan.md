# jcnco.eu rebuild plan

Living plan for the `business-pivot` branch. Background analysis: [context.md](context.md).

## Goal

Turn jcnco.eu from a "displays & ventures" portfolio into a **web and mobile development agency** site
that converts Italian small-business owners (and European clients remotely) into inquiries.

## Decisions

| Topic | Decision |
|---|---|
| Positioning | Web + mobile development agency for small businesses. Brand: **JC&Co.** everywhere. |
| Languages | **Italian primary** at the root (`/progetti`), **English** under `/en` (`/en/work`). |
| Backend | Replace Sanity with **Postgres + custom `/admin`**. Neon in production, Docker locally. Images on Vercel Blob (local folder in dev). Drizzle ORM. |
| Old content | **Drop** all LCD / LED / T-LCD / Startup content. Keep the 7 website projects and the developer blog post. |
| Design | **Evolve** the current bold black-and-white typographic style: color screenshots, one accent color, stronger calls to action. |
| Hosting | Vercel (unchanged). Nothing changes on jcnco.eu until a preview deployment is approved. |
| Speed | Public pages are pre-rendered and cached; admin saves revalidate only the affected pages. Visitors never wait on the database. |

## Status

- [x] **Step 0: Fix what's broken** (`c8f7aeb`): working contact form, correct email link, no dead social links, no "1970 / N/A", real 404s, typos.
- [x] **Step 1: Foundation**: database, language routing, design system
- [x] **Step 2: Admin panel**
- [ ] **Step 3: Migration off Sanity**
- [ ] **Step 4: Agency landing page and public pages**
- [ ] **Step 5: Legal and SEO**
- [ ] **Step 6: Go live**

---

## Step 1: Foundation

- Local Postgres via `docker compose`. Drizzle schema and migrations for:
  - `projects`: Italian/English text, sector, city, client, year, problem/solution, features, live URL, images, testimonial, published/draft, sort order
  - `posts`: Italian/English title, excerpt and Markdown body, cover image, tags, published date, draft flag
  - `inquiries`: contact form submissions with status (new / read / archived)
  - `settings`: one row with phone, WhatsApp, email, Partita IVA, address, socials and starting prices
- Language routing with `proxy.ts`: Italian at `/`, English at `/en`, translated URL segments (`/progetti` ↔ `/en/work`), redirects for non-canonical URLs, `<html lang>` set per language.
- Dictionaries for interface text (`it`, `en`) and a typed `href()` helper so links are never hardcoded.
- Design tokens (accent color, type scale) and base components: `Container`, `Section`, `Eyebrow`, `Button`.

**Why first:** every later step depends on the data model and the URL structure, and changing either later is expensive (broken links, lost Google ranking).
**Effect:** a stable base; the language setup is done once.

**Done notes**
- Schema: `src/server/db/schema.ts`; migrations in `drizzle/`; cached, tagged reads in `src/server/content.ts`.
- Routing: URL map in `src/i18n/routes.ts` (one place to rename a URL), `src/proxy.ts` rewrites and redirects. Old URLs (`/about`, `/contact`, `/what-we-do`, `/projects/*`) redirect permanently to the new Italian ones.
- Header, footer, contact page and 404 are translated; footer and contact read phone, Partita IVA and socials from the `settings` row. The other page bodies are still the old English/Sanity versions until Steps 3–4.
- "Servizi" is left out of the navigation until its page exists (Step 4).
- Unknown URLs return a real 404 with `noindex`. For dynamic routes, Next.js sends a minimal HTML shell and renders the localized 404 page in the browser (React can't use error boundaries during server rendering). Fine for SEO; revisit only if it matters.

## Step 2: Admin panel (`/admin`)

- Login: single admin, password stored as a hash in an environment variable, signed session cookie, rate-limited attempts.
- Projects and posts: create / edit / delete, Italian and English tabs, drag-and-drop image upload, Markdown with preview, draft or published.
- Inquiries inbox; contact form saves to the database and still emails via Resend.
- Settings page (contact details, socials, prices) editable without code.

**Why before public pages:** the pages get built on real data, and content can be filled in while the design is built.
**Effect:** everything is editable from a browser or phone.

**Done notes**
- Login: `npm run admin:password` prints `ADMIN_PASSWORD_HASH` (scrypt) and `ADMIN_SESSION_SECRET`; put both in `.env.local` and in Vercel. Sessions last 7 days; changing either variable logs everyone out. Failed logins are counted in the `login_attempts` table (5 per IP, 50 in total per 15 minutes), because serverless instances don't share memory.
- Code: auth in `src/server/auth/`, form helpers and upload action in `src/server/admin/`, UI in `src/components/admin/`, pages in `src/app/admin/` (`(panel)` holds the logged-in pages; each page and server action checks the session itself).
- Images are resized in the browser (max 2400 px, WebP) before upload, then stored on Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set, or in `public/uploads/` locally (git-ignored). Removed images are not deleted from storage yet.
- Markdown is rendered by `src/components/Markdown.tsx` (react-markdown, raw HTML ignored), shared by the admin preview and, from Step 4, the public pages.
- Contact form saves to `inquiries` first, then emails; the visitor sees success if either works, and the inbox shows whether the email went out. Opening an inquiry marks it read.
- Saves call `updateTag` on `projects` / `posts` / `settings`, so only pages using that data are rebuilt.
- Admin UI is in English. A post with an English title must have an English body; leaving the English title empty keeps it Italian-only.

## Step 3: Migration off Sanity

- One-time script: copy the 7 website projects and the developer post, with images, into the database.
- Remove Sanity completely: packages, `/studio`, schemas, `.sanity/`.

**Effect:** existing work kept without manual copying; smaller, faster build with no Sanity dependency.

## Step 4: Agency landing page and public pages

Landing page sections, in order:

1. Hero: clear Italian headline, two calls to action ("Richiedi un preventivo", WhatsApp)
2. Services: Siti web, App mobile, E-commerce, Manutenzione & hosting
3. Selected work, color screenshots with sector tags
4. How it works: 4 steps with timelines
5. Packages with "da €…" prices
6. Short "Chi sono"
7. Testimonials (hidden until there are some)
8. FAQ
9. Final call to action with the contact form

Plus: services, portfolio, case-study pages, blog, about, contact; floating WhatsApp button on every page.

**Why:** each section answers a question a small-business owner has before contacting: what, how good, how it works, how much, who.
**Effect:** visitors turn into inquiries.

## Step 5: Legal and SEO

- Privacy and cookie pages, consent checkbox on the form, Partita IVA in the footer.
- Per-page titles and descriptions in both languages, `hreflang`, `sitemap.xml`, `robots.txt`, JSON-LD (`ProfessionalService`), Open Graph images.

**Effect:** GDPR-compliant; indexable for "realizzazione siti web Milano", "sviluppo app", etc.

## Step 6: Go live

- Create Neon database and Blob store in the Vercel dashboard (about 5 minutes); set environment variables.
- Run the migration against production, check a Vercel preview deployment, then merge.

---

## Needed from JC

- [ ] Admin password: run `npm run admin:password` and add the two lines to `.env.local` and Vercel
- [ ] WhatsApp and phone number, Partita IVA, package prices, social URLs (can be entered in admin settings)
- [ ] Permission to name each client; color screenshots and live URLs for the projects
- [ ] Review of the Italian and English copy (Step 4)
- [ ] Resend API key and verified jcnco.eu sender domain
