"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";
import { settings, type SocialLink, type StartingPrices } from "@/server/db/schema";
import { TAGS } from "@/server/content";
import { isHttpUrl, optStr, str, type FormState } from "@/server/admin/form";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PRICE_KEYS = ["website", "mobileApp", "ecommerce", "maintenanceMonthly"] as const;

export async function saveSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};

  const email = str(fd, "email", 200);
  if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";

  // wa.me wants digits only, with country code: "+39 333 123 4567" → 393331234567
  const whatsappRaw = str(fd, "whatsapp", 40);
  const whatsapp = whatsappRaw.replace(/[^\d]/g, "") || null;
  if (whatsapp && (whatsapp.length < 8 || whatsapp.length > 15)) errors.whatsapp = "Use the full number with country code, e.g. +39 333 123 4567.";

  const startingPrices = {} as StartingPrices;
  for (const key of PRICE_KEYS) {
    const v = str(fd, `price.${key}`, 10).replace(/[€.\s]/g, "");
    if (!v) startingPrices[key] = null;
    else if (/^\d+$/.test(v)) startingPrices[key] = Number(v);
    else errors[`price.${key}`] = "Whole euros only, e.g. 900.";
  }

  const socials: SocialLink[] = [];
  for (let i = 0; i < 6; i++) {
    const name = str(fd, `social.${i}.name`, 40);
    const url = str(fd, `social.${i}.url`, 300);
    if (!name && !url) continue;
    if (!name || !isHttpUrl(url)) errors[`social.${i}`] = "Give a name and a full URL starting with https://.";
    else socials.push({ name, url });
  }

  if (Object.keys(errors).length) return { status: "error", errors };

  const values = {
    email,
    phone: optStr(fd, "phone", 40),
    whatsapp,
    vatNumber: optStr(fd, "vatNumber", 40),
    address: optStr(fd, "address", 200),
    city: optStr(fd, "city", 80),
    socials,
    startingPrices,
  };
  await db.insert(settings).values({ id: 1, ...values }).onConflictDoUpdate({ target: settings.id, set: values });
  updateTag(TAGS.settings);
  return { status: "success", message: "Saved. The site is updated." };
}
