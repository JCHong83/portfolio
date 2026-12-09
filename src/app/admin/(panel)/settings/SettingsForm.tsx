"use client";

import { AdminForm } from "@/components/admin/AdminForm";
import { TextInput, Field, inputCls } from "@/components/admin/fields";
import { FormSection } from "@/components/admin/ui";
import { useFieldError } from "@/components/admin/AdminForm";
import type { Settings } from "@/server/db/schema";
import { saveSettings } from "./actions";

const PRICES = [
  { key: "website", label: "Website, from €" },
  { key: "ecommerce", label: "E-commerce, from €" },
  { key: "mobileApp", label: "Mobile app, from €" },
  { key: "maintenanceMonthly", label: "Maintenance & hosting, € per month" },
] as const;

function SocialRow({ i, value }: { i: number; value?: { name: string; url: string } }) {
  const error = useFieldError(`social.${i}`);
  return (
    <div>
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <input name={`social.${i}.name`} defaultValue={value?.name} placeholder={i === 0 ? "Instagram" : undefined} aria-label={`Social ${i + 1} name`} className={inputCls} />
        <input name={`social.${i}.url`} defaultValue={value?.url} placeholder={i === 0 ? "https://instagram.com/…" : "https://"} aria-label={`Social ${i + 1} URL`} className={inputCls} />
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function SettingsForm({ settings }: { settings: Settings }) {
  const socials = settings.socials;
  return (
    <AdminForm action={saveSettings}>
      <FormSection title="Contact">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Email" name="email" type="email" defaultValue={settings.email} required />
          <TextInput label="Phone" name="phone" type="tel" defaultValue={settings.phone ?? ""} placeholder="+39 333 123 4567" />
          <TextInput
            label="WhatsApp"
            name="whatsapp"
            type="tel"
            defaultValue={settings.whatsapp ? `+${settings.whatsapp}` : ""}
            placeholder="+39 333 123 4567"
            hint="With country code. Empty hides the WhatsApp buttons."
          />
          <TextInput label="Partita IVA" name="vatNumber" defaultValue={settings.vatNumber ?? ""} placeholder="IT01234567890" />
          <TextInput label="Address" name="address" defaultValue={settings.address ?? ""} />
          <TextInput label="City" name="city" defaultValue={settings.city ?? ""} />
        </div>
      </FormSection>

      <FormSection title="Starting prices">
        <p className="-mt-2 text-sm text-zinc-500">Shown as &ldquo;da €…&rdquo; on the site. Leave empty to show &ldquo;on request&rdquo;.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          {PRICES.map((p) => (
            <TextInput key={p.key} label={p.label} name={`price.${p.key}`} inputMode="numeric" defaultValue={settings.startingPrices[p.key] ?? ""} />
          ))}
        </div>
      </FormSection>

      <FormSection title="Social links">
        <Field label="Shown in the footer, in this order. Empty rows are ignored." name="socials">
          <div className="space-y-2">
            {Array.from({ length: 6 }, (_, i) => (
              <SocialRow key={i} i={i} value={socials[i]} />
            ))}
          </div>
        </Field>
      </FormSection>
    </AdminForm>
  );
}
