"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { switchLocalePath } from "@/i18n/routes";
import { cn } from "@/lib/utils";

/** "IT / EN" toggle that keeps the visitor on the same page. */
export default function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? "/";
  return (
    <nav aria-label={label} className="flex items-center gap-2 font-mono-tech text-[10px]">
      {locales.map((l, i) => (
        <span key={l} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {l === locale ? (
            <span aria-current="true" className="text-brand-black">{l.toUpperCase()}</span>
          ) : (
            <Link
              href={switchLocalePath(pathname, l)}
              hrefLang={l}
              lang={l}
              className={cn("focus-ring hover:text-brand-black transition-colors")}
            >
              {l.toUpperCase()}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
