import "server-only";
import type { Locale } from "./config";
import it, { type Dictionary } from "./dictionaries/it";
import en from "./dictionaries/en";

const dictionaries: Record<Locale, Dictionary> = { it, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
