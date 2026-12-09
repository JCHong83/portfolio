import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { ProjectForm, type ProjectInput } from "../ProjectForm";

export const metadata: Metadata = { title: "New project" };

const empty = { it: "", en: "" };

const blank: ProjectInput = {
  slug: "",
  status: "draft",
  title: empty,
  summary: empty,
  sector: empty,
  clientName: null,
  city: null,
  year: new Date().getFullYear(),
  services: ["website"],
  problem: empty,
  solution: empty,
  result: empty,
  features: { it: [], en: [] },
  liveUrl: null,
  coverImage: null,
  gallery: [],
  testimonial: null,
  featured: false,
  sortOrder: 0,
};

export default function NewProjectPage() {
  return (
    <>
      <Link href="/admin/projects" className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-900">
        ← Projects
      </Link>
      <PageHeader title="New project" />
      <ProjectForm id={null} project={blank} />
    </>
  );
}
