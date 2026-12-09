"use server";

import { Resend } from "resend";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import it from "@/i18n/dictionaries/it";
import { getSettings } from "@/server/content";
import { CONTACT_SERVICES, type ContactService } from "@/lib/services";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(formData: FormData, key: string, max: number) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

export async function sendEmail(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real users never see or fill this field.
  if (field(formData, "company_website", 200)) return { status: "success" };

  const localeRaw = field(formData, "locale", 5);
  const locale = isLocale(localeRaw) ? localeRaw : "it";
  const t = getDictionary(locale).contact.form;

  const name = field(formData, "name", 120);
  const email = field(formData, "email", 200);
  const serviceRaw = field(formData, "service", 40);
  const message = field(formData, "message", 5000);
  const service: ContactService = (CONTACT_SERVICES as readonly string[]).includes(serviceRaw)
    ? (serviceRaw as ContactService)
    : "other";

  if (!name || !EMAIL_RE.test(email) || message.length < 10) {
    return { status: "error", message: t.errorInvalid };
  }

  const settings = await getSettings();
  const failed: ContactState = { status: "error", message: `${t.errorSend} ${settings.email}` };

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact form: RESEND_API_KEY is not set");
    return failed;
  }

  const serviceLabel = it.services[service]; // notification is always in Italian
  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.CONTACT_FROM_EMAIL || "JC&Co. Website <onboarding@resend.dev>",
    to: process.env.CONTACT_TO_EMAIL || settings.email,
    replyTo: email,
    subject: `Nuova richiesta: ${serviceLabel} — ${name}`,
    text: `Nome: ${name}\nEmail: ${email}\nServizio: ${serviceLabel}\nLingua: ${locale}\n\n${message}`,
  });

  if (error) {
    console.error("Contact form: Resend error", error);
    return failed;
  }
  return { status: "success" };
}
