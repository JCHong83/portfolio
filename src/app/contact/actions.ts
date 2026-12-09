"use server";

import { Resend } from "resend";
import { contactServices, site } from "@/lib/site";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(formData: FormData, key: string, max: number) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

export async function sendEmail(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Honeypot: real users never see or fill this field.
  if (field(formData, "company_website", 200)) {
    return { status: "success" };
  }

  const name = field(formData, "name", 120);
  const email = field(formData, "email", 200);
  const serviceRaw = field(formData, "service", 60);
  const message = field(formData, "message", 5000);
  const service = (contactServices as readonly string[]).includes(serviceRaw)
    ? serviceRaw
    : "Other";

  if (!name || !EMAIL_RE.test(email) || message.length < 10) {
    return {
      status: "error",
      message:
        "Please fill in your name, a valid email and a message (at least 10 characters).",
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact form: RESEND_API_KEY is not set");
    return { status: "error", message: `Sending failed. Please write to ${site.email}.` };
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.CONTACT_FROM_EMAIL || "JC&Co. Website <onboarding@resend.dev>",
    to: process.env.CONTACT_TO_EMAIL || site.email,
    replyTo: email,
    subject: `Nuova richiesta: ${service} — ${name}`,
    text: `Nome: ${name}\nEmail: ${email}\nServizio: ${service}\n\n${message}`,
  });

  if (error) {
    console.error("Contact form: Resend error", error);
    return { status: "error", message: `Sending failed. Please write to ${site.email}.` };
  }

  return { status: "success" };
}
