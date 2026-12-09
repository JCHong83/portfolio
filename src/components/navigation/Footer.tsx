import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/it";
import { href, type RouteKey } from "@/i18n/routes";
import type { Settings } from "@/server/db/schema";

// "services" joins the nav in Step 4, when its page exists.
const navKeys: RouteKey[] = ["projects", "about", "blog", "contact"];

export default function Footer({
  locale,
  dict,
  settings,
}: {
  locale: Locale;
  dict: Dictionary;
  settings: Settings;
}) {
  const t = dict.footer;
  const socials = settings.socials.filter((s) => s.url);

  return (
    <footer className="bg-zinc-50 pt-24 pb-12 px-6 md:px-12 border-t border-zinc-200">
      <div className="max-w-350 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-20 mb-24">
          <div>
            <span className="font-mono-tech mb-8 block">{t.ctaEyebrow}</span>
            <h2 className="text-5xl md:text-7xl mb-12">{t.ctaTitle}</h2>
            <Link
              href={href(locale, "contact")}
              className="focus-ring inline-block border-b-2 border-black pb-2 font-bold uppercase tracking-widest hover:text-zinc-500 hover:border-zinc-500 transition-all"
            >
              {t.ctaLink}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col gap-4">
              <span className="font-mono-tech text-zinc-400">{t.navigation}</span>
              {navKeys.map((key) => (
                <Link key={key} href={href(locale, key)} className="hover:underline">
                  {dict.nav[key as keyof typeof dict.nav]}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-4">
              <span className="font-mono-tech text-zinc-400">{t.contact}</span>
              <a href={`mailto:${settings.email}`} className="hover:underline break-all">{settings.email}</a>
              {settings.phone && (
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="hover:underline">{settings.phone}</a>
              )}
              {socials.map((s) => (
                <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {s.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-12 border-t border-zinc-200 flex flex-col md:flex-row justify-between gap-6 font-mono-tech text-[10px]">
          <p>
            © {new Date().getFullYear()} {dict.meta.siteName} {t.rights}
            {settings.vatNumber && ` — ${t.vat} ${settings.vatNumber}`}
          </p>
          {settings.city && <p>{settings.city}</p>}
        </div>
      </div>
    </footer>
  );
}
