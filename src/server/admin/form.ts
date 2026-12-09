import "server-only";
import type { Localized, LocalizedList, StoredImage } from "@/server/db/schema";

/** Result of an admin form action, read by <AdminForm>. */
export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Field name → error, shown next to the field. */
  errors?: Record<string, string>;
};

export const idle: FormState = { status: "idle" };

export function str(fd: FormData, key: string, max = 500): string {
  return String(fd.get(key) ?? "").trim().slice(0, max);
}

export function optStr(fd: FormData, key: string, max = 500): string | null {
  return str(fd, key, max) || null;
}

/** Reads <key>.it and <key>.en. */
export function loc(fd: FormData, key: string, max = 500): Localized {
  return { it: str(fd, `${key}.it`, max), en: str(fd, `${key}.en`, max) };
}

/** Reads <key>.it and <key>.en textareas, one item per line. */
export function locList(fd: FormData, key: string): LocalizedList {
  const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 50);
  return { it: lines(str(fd, `${key}.it`, 10_000)), en: lines(str(fd, `${key}.en`, 10_000)) };
}

export function optInt(fd: FormData, key: string): number | null {
  const v = str(fd, key, 20);
  if (!v) return null;
  const n = Number(v);
  return Number.isInteger(n) ? n : null;
}

export function bool(fd: FormData, key: string): boolean {
  return fd.get(key) === "on" || fd.get(key) === "true";
}

function isImage(v: unknown): v is StoredImage {
  const i = v as StoredImage;
  return (
    !!i &&
    typeof i.url === "string" &&
    (i.url.startsWith("/uploads/") || i.url.startsWith("https://")) &&
    Number.isFinite(i.width) &&
    Number.isFinite(i.height) &&
    typeof i.alt?.it === "string" &&
    typeof i.alt?.en === "string"
  );
}

/** Images travel as JSON in a hidden input written by <ImageField>/<GalleryField>. */
export function images(fd: FormData, key: string): StoredImage[] {
  try {
    const parsed = JSON.parse(String(fd.get(key) ?? "[]"));
    const list = Array.isArray(parsed) ? parsed : [parsed];
    return list.filter(isImage).map((i) => ({
      url: i.url,
      width: Math.round(i.width),
      height: Math.round(i.height),
      alt: { it: i.alt.it.slice(0, 300), en: i.alt.en.slice(0, 300) },
    }));
  } catch {
    return [];
  }
}

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

export function isHttpUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}
