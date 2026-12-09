"use client";

import { usePathname } from "next/navigation";
import { parsePublicPath, href } from "@/i18n/routes";
import it from "@/i18n/dictionaries/it";
import en from "@/i18n/dictionaries/en";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";

// not-found.tsx receives no params, so the language is read from the URL.
export default function NotFound() {
  const { locale } = parsePublicPath(usePathname() ?? "/");
  const t = (locale === "en" ? en : it).notFound;

  return (
    <main>
      <Section className="min-h-[60vh]">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h1 className="mb-10">{t.title}</h1>
        <p className="mb-12 max-w-xl text-xl text-zinc-600">{t.text}</p>
        <ButtonLink href={href(locale, "home")} size="lg">
          {t.back} →
        </ButtonLink>
      </Section>
    </main>
  );
}
