import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getSettings } from "@/server/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import ContactForm from "./ContactForm";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(locale as Locale).nav.contact };
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const t = dict.contact;
  const settings = await getSettings();
  const socials = settings.socials.filter((s) => s.url);

  return (
    <main className="min-h-screen bg-white">
      <section className="px-6 md:px-12 pt-40 pb-32">
        <div className="max-w-350 mx-auto grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-24">
          <div className="md:col-span-5">
            <Eyebrow className="text-zinc-400">{t.eyebrow}</Eyebrow>
            <h1 className="text-zinc-900 leading-[0.8] mb-12 uppercase">
              {t.titleTop} <br /> <span className="text-zinc-300">{t.titleBottom}</span>
            </h1>

            <div className="space-y-12 mt-20">
              <div>
                <span className="font-mono-tech text-[10px] text-zinc-400 uppercase block mb-4">{t.direct}</span>
                <a href={`mailto:${settings.email}`} className="text-2xl md:text-3xl font-bold hover:text-zinc-500 transition-colors break-all">
                  {settings.email}
                </a>
                {settings.phone && (
                  <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="block text-xl text-zinc-600 mt-2 hover:text-black">
                    {settings.phone}
                  </a>
                )}
              </div>

              <div>
                <span className="font-mono-tech text-[10px] text-zinc-400 uppercase block mb-4">{t.location}</span>
                <p className="text-xl text-zinc-600 whitespace-pre-line">{t.locationText}</p>
              </div>

              {socials.length > 0 && (
                <div>
                  <span className="font-mono-tech text-[10px] text-zinc-400 uppercase block mb-4">{t.social}</span>
                  <div className="flex flex-wrap gap-6 text-sm font-bold uppercase tracking-widest">
                    {socials.map((s) => (
                      <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-zinc-400 transition-all">
                        {s.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-7 pt-4">
            <ContactForm locale={locale} dict={dict} />
          </div>
        </div>
      </section>
    </main>
  );
}
