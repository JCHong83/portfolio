export const locales = ["it", "en"] as const;
export type Locale = (typeof locales)[number];

/** Served at the root without a prefix; other locales live under /<locale>. */
export const defaultLocale: Locale = "it";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** BCP 47 tags for <html lang>, Open Graph and date formatting. */
export const localeTags: Record<Locale, string> = { it: "it-IT", en: "en-GB" };
