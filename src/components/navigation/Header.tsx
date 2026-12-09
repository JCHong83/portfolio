"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/it";
import { href, type RouteKey } from "@/i18n/routes";
import { ButtonLink } from "@/components/ui/Button";
import LanguageSwitch from "./LanguageSwitch";

// "services" joins the nav in Step 4, when its page exists.
const navKeys: RouteKey[] = ["projects", "about", "blog", "contact"];

export default function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [isOpen, setIsOpen] = useState(false);
  const t = dict.nav;
  const links = navKeys.map((key) => ({ key, label: t[key as keyof typeof t], url: href(locale, key) }));

  return (
    <header className="fixed top-0 w-full z-50 border-b border-zinc-100 bg-white/80 backdrop-blur-md">
      <nav className="max-w-350 mx-auto px-6 md:px-12 h-20 flex items-center justify-between gap-6">
        <Link href={href(locale, "home")} className="focus-ring text-xl font-black tracking-tighter uppercase">
          JC <span className="text-zinc-400">&amp; Co.</span>
        </Link>

        {/* Desktop */}
        <div className="hidden lg:flex items-center gap-8">
          {links.map((link) => (
            <Link key={link.key} href={link.url} className="focus-ring font-mono-tech text-[10px] hover:text-brand-black transition-colors">
              {link.label}
            </Link>
          ))}
          <LanguageSwitch locale={locale} label={dict.languageSwitch.label} />
          <ButtonLink href={href(locale, "contact")}>{t.cta}</ButtonLink>
        </div>

        {/* Mobile toggle */}
        <button
          className="focus-ring lg:hidden font-mono-tech text-[10px]"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? `${t.menuClose} −` : `${t.menuOpen} +`}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-white border-b border-zinc-100 p-6 lg:hidden flex flex-col gap-6"
          >
            {links.map((link) => (
              <Link
                key={link.key}
                href={link.url}
                onClick={() => setIsOpen(false)}
                className="text-4xl font-bold tracking-tighter uppercase"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center justify-between gap-6 pt-4 border-t border-zinc-100">
              <LanguageSwitch locale={locale} label={dict.languageSwitch.label} />
              <ButtonLink href={href(locale, "contact")}>{t.cta}</ButtonLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
