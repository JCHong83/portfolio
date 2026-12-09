"use client";

import { useActionState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/it";
import { CONTACT_SERVICES } from "@/lib/services";
import { Button } from "@/components/ui/Button";
import { submitInquiry, type ContactState } from "./actions";

const initialState: ContactState = { status: "idle" };

const fieldBox = "flex flex-col gap-2 border-b border-zinc-200 pb-4 focus-within:border-black transition-all";
const labelCls = "font-mono-tech text-[9px] text-zinc-400 uppercase";
const inputCls = "bg-transparent text-xl outline-none placeholder:text-zinc-300";

export default function ContactForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [state, formAction, pending] = useActionState(submitInquiry, initialState);
  const t = dict.contact.form;

  if (state.status === "success") {
    return (
      <div role="status" className="border-t border-black pt-12">
        <span className="font-mono-tech text-[10px] text-zinc-400 uppercase block mb-6">{t.successEyebrow}</span>
        <p className="text-3xl md:text-4xl font-bold leading-tight">{t.successText}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-12">
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot for bots: hidden from users and screen readers */}
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className={fieldBox}>
          <label htmlFor="name" className={labelCls}>{t.name}</label>
          <input id="name" name="name" type="text" required maxLength={120} autoComplete="name" placeholder={t.namePlaceholder} className={inputCls} />
        </div>
        <div className={fieldBox}>
          <label htmlFor="email" className={labelCls}>{t.email}</label>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" placeholder={t.emailPlaceholder} className={inputCls} />
        </div>
      </div>

      <div className={fieldBox}>
        <label htmlFor="service" className={labelCls}>{t.service}</label>
        <select id="service" name="service" defaultValue={CONTACT_SERVICES[0]} className="bg-transparent text-xl outline-none appearance-none cursor-pointer">
          {CONTACT_SERVICES.map((s) => (
            <option key={s} value={s}>{dict.services[s]}</option>
          ))}
        </select>
      </div>

      <div className={fieldBox}>
        <label htmlFor="message" className={labelCls}>{t.message}</label>
        <textarea id="message" name="message" rows={4} required minLength={10} maxLength={5000} placeholder={t.messagePlaceholder} className={`${inputCls} resize-none`} />
      </div>

      {state.status === "error" && (
        <p role="alert" className="text-red-600 text-lg">{state.message}</p>
      )}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? t.sending : t.submit} <span aria-hidden="true">→</span>
      </Button>
    </form>
  );
}
