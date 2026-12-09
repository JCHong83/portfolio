import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { settings } from "@/server/db/schema";
import { getSettings } from "@/server/content";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  // Read the row directly (not the cached copy) so the form shows what's stored.
  const row = (await db.query.settings.findFirst({ where: eq(settings.id, 1) })) ?? (await getSettings());
  return (
    <>
      <PageHeader title="Settings" description="Contact details, prices and social links used across the site." />
      <SettingsForm settings={row} />
    </>
  );
}
