"use client";

import { AdminForm } from "@/components/admin/AdminForm";
import { LangTabs, LocalizedInput, LocalizedMarkdown, LocalizedTextArea, StatusSelect, TextInput } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { SlugInput } from "@/components/admin/SlugInput";
import { FormSection } from "@/components/admin/ui";
import type { Post } from "@/server/db/schema";
import { savePost } from "./actions";

export type PostInput = Omit<Post, "id" | "createdAt" | "updatedAt">;

/** Date as YYYY-MM-DD in Italian time, for <input type="date">. */
const toDateInput = (d: Date | null) => (d ? new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(d) : "");

export function PostForm({ id, post }: { id: number | null; post: PostInput }) {
  return (
    <AdminForm action={savePost.bind(null, id)} submitLabel={id === null ? "Create post" : "Save"}>
      <LangTabs>
        <div className="space-y-6">
          <FormSection title="Post">
            <LocalizedInput label="Title" name="title" value={post.title} hint="Leave the English title empty to publish in Italian only." />
            <SlugInput defaultValue={post.slug} sourceName="title.it" section="blog" autoFill={id === null} />
            <LocalizedTextArea label="Excerpt" name="excerpt" value={post.excerpt} hint="Shown in the blog list and search results." maxLength={500} />
            <LocalizedMarkdown label="Text" name="body" value={post.body} rows={20} />
          </FormSection>
          <FormSection title="Publishing">
            <div className="grid gap-5 sm:grid-cols-2">
              <StatusSelect defaultValue={post.status} />
              <TextInput label="Date" name="publishedAt" type="date" defaultValue={toDateInput(post.publishedAt)} hint="Empty: today, when published." />
            </div>
            <TextInput label="Tags" name="tags" defaultValue={post.tags.join(", ")} placeholder="siti web, seo" hint="Comma separated." />
            <ImageField label="Cover image" name="coverImage" folder="posts" value={post.coverImage ? [post.coverImage] : []} />
          </FormSection>
        </div>
      </LangTabs>
    </AdminForm>
  );
}
