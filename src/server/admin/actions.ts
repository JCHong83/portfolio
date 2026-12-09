"use server";

import { redirect } from "next/navigation";
import { endSession, requireAdmin } from "@/server/auth/session";
import { storeImage } from "@/server/media";

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

const FOLDERS = ["projects", "posts"] as const;

/** Called by the image fields; width/height/alt are added by the browser. */
export async function uploadImage(fd: FormData): Promise<UploadResult> {
  await requireAdmin();
  const file = fd.get("file");
  const folder = String(fd.get("folder"));
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "No file received." };
  if (!(FOLDERS as readonly string[]).includes(folder)) return { ok: false, error: "Invalid folder." };
  try {
    return { ok: true, url: await storeImage(file, folder) };
  } catch (e) {
    console.error("Image upload failed", e);
    return { ok: false, error: e instanceof Error ? e.message : "Upload failed." };
  }
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}
