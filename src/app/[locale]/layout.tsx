import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter, JetBrains_Mono } from "next/font/google";
import "../globals.css";

import Header from "@/components/navigation/Header";
import Footer from "@/components/navigation/Footer";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getSettings } from "@/server/content";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

// Pre-render both languages. Don't set dynamicParams = false here: layout
// segment config is inherited by child routes ([slug], [...rest]).
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).meta;
  return {
    title: { default: t.defaultTitle, template: `%s | ${t.siteName}` },
    description: t.defaultDescription,
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const settings = await getSettings();

  return (
    <html lang={locale} className={`${inter.variable} ${mono.variable}`}>
      <body className="site antialiased pt-20">
        <Header locale={locale as Locale} dict={dict} />
        {children}
        <Footer locale={locale as Locale} dict={dict} settings={settings} />
      </body>
    </html>
  );
}
