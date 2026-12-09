import { defaultLocale, locales, type Locale } from "./config";

/**
 * Public URL segment of each page, per language. The key is also the folder
 * name under src/app/[locale]/, so /progetti and /en/work both render
 * src/app/[locale]/projects. Changing a segment here changes the public URL:
 * add a redirect in next.config.ts when you do.
 */
export const routes = {
  home: { it: "", en: "" },
  services: { it: "servizi", en: "services" },
  projects: { it: "progetti", en: "work" },
  blog: { it: "blog", en: "blog" },
  about: { it: "chi-sono", en: "about" },
  contact: { it: "contatti", en: "contact" },
  privacy: { it: "privacy", en: "privacy" },
  cookies: { it: "cookie", en: "cookies" },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof routes;

const routeKeys = Object.keys(routes) as RouteKey[];

/** Public URL for a page, e.g. href("it", "projects", "sito-web-barbiere") → "/progetti/sito-web-barbiere". */
export function href(locale: Locale, key: RouteKey, slug?: string): string {
  const parts = [locale === defaultLocale ? "" : locale, routes[key][locale], slug ?? ""];
  const path = parts.filter(Boolean).join("/");
  return `/${path}`;
}

/** Route key for a public segment in a given language, if any. */
export function keyForSegment(locale: Locale, segment: string): RouteKey | undefined {
  return routeKeys.find((k) => routes[k][locale] === segment && segment !== "");
}

/** Route key for a segment used by any language or the internal folder name. */
export function keyForAnySegment(segment: string): RouteKey | undefined {
  if ((routeKeys as string[]).includes(segment) && segment !== "home") return segment as RouteKey;
  for (const l of locales) {
    const k = keyForSegment(l, segment);
    if (k) return k;
  }
  return undefined;
}

/** Splits a public pathname into locale, route key and the rest (e.g. a slug). */
export function parsePublicPath(pathname: string): {
  locale: Locale;
  key: RouteKey | undefined;
  rest: string[];
} {
  const segs = pathname.split("/").filter(Boolean);
  let locale: Locale = defaultLocale;
  // Accepts public paths (/progetti/x, /en/work/x) and internal ones (/it/projects/x).
  if (segs[0] && (locales as readonly string[]).includes(segs[0])) {
    locale = segs.shift() as Locale;
  }
  if (segs.length === 0) return { locale, key: "home", rest: [] };
  return {
    locale,
    key: keyForSegment(locale, segs[0]) ?? keyForAnySegment(segs[0]),
    rest: segs.slice(1),
  };
}

/** Same page in another language (slugs are shared between languages). */
export function switchLocalePath(pathname: string, target: Locale): string {
  const { key, rest } = parsePublicPath(pathname);
  if (!key) return href(target, "home");
  return href(target, key, rest.join("/") || undefined);
}
