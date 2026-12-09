import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { projects } from "@/server/db/schema";
import { href } from "@/i18n/routes";
import { Badge, PageHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ProjectForm } from "../ProjectForm";
import { deleteProject } from "../actions";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params, searchParams }: PageProps<"/admin/projects/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const project = await db.query.projects.findFirst({ where: eq(projects.id, id) });
  if (!project) notFound();
  const { created } = await searchParams;

  return (
    <>
      <Link href="/admin/projects" className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-900">
        ← Projects
      </Link>
      <PageHeader
        title={project.title.it || "(untitled)"}
        description={<Badge value={project.status} />}
        actions={
          project.status === "published" && (
            <a href={href("it", "projects", project.slug)} target="_blank" className="admin-btn admin-btn-secondary">
              View on site ↗
            </a>
          )
        }
      />
      {created && <p className="mb-6 rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">Project created.</p>}
      <ProjectForm id={project.id} project={project} />
      <div className="mt-12 border-t border-zinc-200 pt-6">
        <ConfirmButton action={deleteProject.bind(null, project.id)} confirmText={`Delete "${project.title.it}"? This can't be undone.`}>
          Delete project
        </ConfirmButton>
      </div>
    </>
  );
}
