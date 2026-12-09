"use client";

import { AdminForm } from "@/components/admin/AdminForm";
import { Checkbox, Field, LangTabs, LocalizedInput, LocalizedList, LocalizedMarkdown, LocalizedTextArea, StatusSelect, TextInput } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { SlugInput } from "@/components/admin/SlugInput";
import { FormSection } from "@/components/admin/ui";
import { SERVICE_KEYS } from "@/lib/services";
import type { Project } from "@/server/db/schema";
import { saveProject } from "./actions";

const SERVICE_LABELS = { website: "Website", "mobile-app": "Mobile app", ecommerce: "E-commerce", maintenance: "Maintenance & hosting" };

export type ProjectInput = Omit<Project, "id" | "createdAt" | "updatedAt" | "publishedAt">;

export function ProjectForm({ id, project }: { id: number | null; project: ProjectInput }) {
  const p = project;
  const t = p.testimonial;
  return (
    <AdminForm action={saveProject.bind(null, id)} submitLabel={id === null ? "Create project" : "Save"}>
      <LangTabs>
        <div className="space-y-6">
          <FormSection title="Basics">
            <LocalizedInput label="Title" name="title" value={p.title} />
            <SlugInput defaultValue={p.slug} sourceName="title.it" section="progetti" autoFill={id === null} />
            <LocalizedTextArea label="Summary" name="summary" value={p.summary} hint="One or two sentences for cards and search results." maxLength={400} />
            <div className="grid gap-5 sm:grid-cols-2">
              <StatusSelect defaultValue={p.status} />
              <TextInput label="Sort order" name="sortOrder" type="number" defaultValue={p.sortOrder} hint="Lower numbers come first." />
            </div>
            <Checkbox label="Featured on the home page" name="featured" defaultChecked={p.featured} />
          </FormSection>

          <FormSection title="Client">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Client name" name="clientName" defaultValue={p.clientName ?? ""} hint="Only with the client's permission." />
              <TextInput label="City" name="city" defaultValue={p.city ?? ""} />
              <TextInput label="Year" name="year" type="number" defaultValue={p.year ?? ""} />
              <TextInput label="Live URL" name="liveUrl" type="url" defaultValue={p.liveUrl ?? ""} placeholder="https://" />
            </div>
            <LocalizedInput label="Sector" name="sector" value={p.sector} hint="e.g. Barbiere / Barber shop" maxLength={100} />
            <Field label="Services" name="services">
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {SERVICE_KEYS.map((s) => (
                  <Checkbox key={s} label={SERVICE_LABELS[s]} name="services" value={s} defaultChecked={p.services.includes(s)} />
                ))}
              </div>
            </Field>
          </FormSection>

          <FormSection title="Images">
            <ImageField label="Cover image" name="coverImage" folder="projects" value={p.coverImage ? [p.coverImage] : []} hint="Shown on cards and at the top of the case study. A wide screenshot works best." />
            <ImageField label="Gallery" name="gallery" folder="projects" value={p.gallery} multiple />
          </FormSection>

          <FormSection title="Case study">
            <LocalizedMarkdown label="The problem" name="problem" value={p.problem} rows={6} />
            <LocalizedMarkdown label="What we built" name="solution" value={p.solution} rows={8} />
            <LocalizedMarkdown label="The result" name="result" value={p.result} rows={5} />
            <LocalizedList label="Key features" name="features" value={p.features} />
          </FormSection>

          <FormSection title="Testimonial (optional)">
            <LocalizedTextArea label="Quote" name="testimonial.quote" value={t?.quote ?? { it: "", en: "" }} rows={3} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Author" name="testimonial.author" defaultValue={t?.author ?? ""} placeholder="Marco Rossi" />
              <div className="space-y-5">
                <LocalizedInput label="Role" name="testimonial.role" value={t?.role ?? { it: "", en: "" }} hint="e.g. Titolare, Barberia Rossi" maxLength={120} />
              </div>
            </div>
          </FormSection>
        </div>
      </LangTabs>
    </AdminForm>
  );
}
