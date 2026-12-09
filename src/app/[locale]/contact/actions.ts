"use server";

import { Resend } from "resend";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import it from "@/i18n/dictionaries/it";
import { eq } from "drizzle-orm";
import { getSettings } from "@/server/content";
import { db } from "@/server/db";
import { inquiries } from "@/server/db/schema";
import { CONTACT_SERVICES, type ContactService } from "@/lib/services";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(formData: FormData, key: string, max: number) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

export async function submitInquiry(_prev: ContactState, formData: FormData): Promise<ContactState> {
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

  // Save first: the inquiry reaches the admin inbox even if the email fails.
  let inquiryId: number | null = null;
  try {
    const [row] = await db.insert(inquiries).values({ name, email, service, message, locale }).returning({ id: inquiries.id });
    inquiryId = row.id;
  } catch (e) {
    console.error("Contact form: could not save inquiry", e);
  }

  const emailSent = await notify({ name, email, service, message, locale });
  if (emailSent && inquiryId !== null) {
    await db.update(inquiries).set({ emailSent: true }).where(eq(inquiries.id, inquiryId)).catch(() => {});
  }

  if (inquiryId === null && !emailSent) {
    const settings = await getSettings();
    return { status: "error", message: `${t.errorSend} ${settings.email}` };
  }
  return { status: "success" };
}

async function notify(q: { name: string; email: string; service: ContactService; message: string; locale: string }): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact form: RESEND_API_KEY is not set");
    return false;
  }
  const settings = await getSettings();
  const serviceLabel = it.services[q.service]; // notification is always in Italian
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.CONTACT_FROM_EMAIL || "JC&Co. Website <onboarding@resend.dev>",
      to: process.env.CONTACT_TO_EMAIL || settings.email,
      replyTo: q.email,
      subject: `Nuova richiesta: ${serviceLabel} — ${q.name}`,
      text: `Nome: ${q.name}\nEmail: ${q.email}\nServizio: ${serviceLabel}\nLingua: ${q.locale}\n\n${q.message}`,
    });
    if (error) {
      console.error("Contact form: Resend error", error);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Contact form: Resend error", e);
    return false;
  }
}
