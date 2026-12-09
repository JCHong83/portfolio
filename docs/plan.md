I've read docs/context.md and every page, component, Sanity schema and query in the repo. Reading the code confirms what the chat review found on the live site. It also shows why several of those problems happen, and turns up a few that the chat couldn't see from outside.

What the code shows

Problems the chat missed:

1. The contact form doesn't work at all. The <form> in src/app/contact/page.tsx has no action, the inputs have no name attributes, and nothing calls sendEmail(). Pressing "Send Inquiry" just reloads the page. On top of that, actions.ts sends to your-email@example.com from Resend's test sender. So no form submission has ever reached you.
2. "Year: 1970", "Client: N/A", the empty Category and "Written by Visionary" come from a mismatch between the Sanity schemas and the queries, not from missing content. The queries ask for fields the schemas don't define:
   - Projects: the queries ask for categories[0], publishedAt, clientName, servicesList and gallery. The schema only has category, description and details.
   - Posts: the queries ask for author, categories and hashtags. None of them exist in the schema.

   Filling in more content in Sanity won't fix this. The schemas have to change first.
3. Changing the page titles needs some restructuring first. About and Contact are entire "use client" components, and Next.js doesn't let a client component export metadata. That's partly why every page shows the same "Visionary Digital" title.
4. Pages that don't exist look like real pages to Google. A missing project or post returns a "not found" text with a 200 status instead of a real 404 (notFound()). There's also no sitemap.xml, no robots.txt, no structured data, and the page is marked lang="en".
5. Smaller issues:
   - If there are no blog posts, the home page crashes, because LatestBlog.tsx uses posts[0] without checking it exists.
   - The footer link /#what-we-do points to a section that doesn't exist.
   - There's a typo in a class name (tracking-toghter) and in an import path (next//image).
   - src/lib/*.ts are empty files, and styled-components is installed but unused.

Problems the chat found, confirmed in the code: the mailto:hello@visionary.com link, the social links that go to #, grayscale images everywhere, the LCD/LED-first hero, the "followed followed" typo, and "EST. 2026".

Proposed plan

The order follows one rule: stop losing leads first, then fix the base everything else is built on, then change the message, then add the pages that sell, then SEO, which depends on the final URLs and language.

Step 0: Decisions and content from you (blocks later steps)

- Language setup (details below).
- Your WhatsApp and phone number, real social profile URLs, Partita IVA, and your package prices ("da €…").
- Whether you have permission to name each client, plus live URLs and color screenshots for the 7 projects.
- Which 1–2 niches get their own landing pages (for example officine and barbieri).

Why: this is real-world information I can't invent. Prices and client names are what make the site credible.

Step 1: Fix what's broken (about half a day)

- Connect the form to the server action, add a "Sito web" option to the service list, send to your real address, and show success and error messages.
- Fix the mailto link. Fix the social links, or remove them if you'd rather not link profiles.
- Return real 404s, guard against an empty blog list, and fix the dead footer link and the typos.

Why: each of these is either losing you inquiries right now or signals "unfinished template" to a prospect.
Effect: inquiries actually reach you, and you can safely send people to the site.

Step 2: Fix the content structure for case studies

- Extend the Sanity project schema: client, sector, city, year, problem, solution, features, gallery, live URL, testimonial and result.
- Extend post with author, category and tags, and align every query with the schemas.

Why: this is the root cause of 1970/N/A, and it has to be in place before the case-study pages can exist.
Effect: you fill in fields in the Studio and each project becomes a proper case study without touching code.

Step 3: Repositioning and language

- Set up the language routing, with Italian as the default.
- Rewrite the home hero to be about websites for small businesses, with a call-to-action button right below.
- Move LCD/LED/Startup into a secondary section.
- Rewrite the About page around you as a trustworthy local person (Milan; Italian, English and Korean).
- Use one brand name everywhere ("JC&Co.").
- Show images in color.

Why: a barber or mechanic has to recognize within 5 seconds that the site is for them.
Effect: fewer visitors leave right away, and every cold email or shop visit you make lands on a relevant message.

Step 4: Pages that sell

- A /siti-web page with 3 packages, starting prices, a monthly maintenance plan, the process (call → proposal → design → launch, with timelines) and an FAQ.
- A WhatsApp button and phone number on every page.
- Rebuild the project pages as case studies.
- Landing pages per niche, for example /siti-web-per-officine, each with the matching case study.

Why: buyers decide on price, proof and how easy it is to reach you. The niche pages are also what you link in outreach.
Effect: these become the conversion pages for your prospecting, and for Google searches like "siti web per officine".

Step 5: Legal and trust basics for Italy

- Privacy and cookie policy pages, a consent checkbox on the form, and Partita IVA and city in the footer.

Why: the form collects personal data, so this is required under GDPR. Italian business owners also check for a Partita IVA.
Effect: you're compliant, and the site looks like a legitimate business.

Step 6: SEO and technical

- Split pages so each can have its own Italian title and description.
- Add sitemap.ts, robots.ts, hreflang language tags, Open Graph images, and LocalBusiness/ProfessionalService structured data (JSON-LD).
- Add caching settings to the blog and project pages so new content shows up without a redeploy.
- Run a PageSpeed and mobile check.

Why: this comes last because it depends on the final URLs and language. A fast site is also a sales demo in itself.
Effect: you can start ranking for "realizzazione siti web Milano" and the niche keywords, and links look good when shared on WhatsApp and LinkedIn.

Step 7: Your work outside the code

- Fill in the case studies in Sanity, publish one new blog post, set up a Google Business Profile, and ask clients for reviews.

The one decision I need now: language setup

I recommend putting Italian at the root (jcnco.eu/) and English under /en, built with a [locale] segment from the start. At first only the key pages would get English versions. Going Italian-only now and adding English later is simpler today, but it would mean changing every URL later and losing any Google ranking already earned.

If you agree, I'll start with Step 1. It's independent of the other decisions and fixes the leaks today.

Should I start Step 1 now, and use Italian at the root with English under /en?