"use client";

import { useRef, useState } from "react";
import { uploadImage } from "@/server/admin/actions";
import type { StoredImage } from "@/server/db/schema";
import { cn } from "@/lib/utils";
import { useFieldError } from "./AdminForm";
import { inputCls } from "./fields";
import { prepareImage } from "./resize";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";

/**
 * Image upload with drag and drop. Single image (`multiple` false) or an
 * ordered gallery. The value is sent as JSON in a hidden input named `name`.
 */
export function ImageField({
  label,
  name,
  folder,
  value,
  multiple = false,
  hint,
}: {
  label: string;
  name: string;
  folder: "projects" | "posts";
  value: StoredImage[];
  multiple?: boolean;
  hint?: string;
}) {
  const [items, setItems] = useState<StoredImage[]>(value);
  const [busy, setBusy] = useState(0);
  const [uploadError, setUploadError] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const error = useFieldError(name);

  async function addFiles(files: FileList | File[]) {
    setUploadError(undefined);
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const chosen = multiple ? list : list.slice(0, 1);
    if (!chosen.length) return;
    setBusy((n) => n + chosen.length);
    for (const original of chosen) {
      try {
        const { file, width, height } = await prepareImage(original);
        const fd = new FormData();
        fd.set("file", file);
        fd.set("folder", folder);
        const res = await uploadImage(fd);
        if (!res.ok) {
          setUploadError(`${original.name}: ${res.error}`);
        } else {
          const img: StoredImage = { url: res.url, width, height, alt: { it: "", en: "" } };
          setItems((prev) => (multiple ? [...prev, img] : [img]));
        }
      } catch {
        setUploadError(`${original.name}: could not read this image.`);
      } finally {
        setBusy((n) => n - 1);
      }
    }
  }

  const update = (i: number, patch: Partial<StoredImage>) => setItems((prev) => prev.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const remove = (i: number) => setItems((prev) => prev.filter((_, j) => j !== i));
  const move = (i: number, d: -1 | 1) =>
    setItems((prev) => {
      const next = [...prev];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });

  const showDrop = multiple || items.length === 0;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-zinc-800">{label}</p>
      <input type="hidden" name={name} value={JSON.stringify(multiple ? items : (items[0] ?? null))} />

      {items.length > 0 && (
        <ul className="space-y-3">
          {items.map((img, i) => (
            <li key={img.url} className="flex flex-col gap-3 rounded-md border border-zinc-200 p-3 sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail, any host */}
              <img src={img.url} alt="" className="h-28 w-full rounded bg-zinc-100 object-contain sm:w-44" />
              <div className="flex-1 space-y-2">
                <input
                  aria-label="Alt text (Italian)"
                  placeholder="Alt text IT: what the image shows"
                  value={img.alt.it}
                  maxLength={300}
                  onChange={(e) => update(i, { alt: { ...img.alt, it: e.target.value } })}
                  className={cn(inputCls, "text-sm")}
                />
                <input
                  aria-label="Alt text (English)"
                  placeholder="Alt text EN"
                  value={img.alt.en}
                  maxLength={300}
                  onChange={(e) => update(i, { alt: { ...img.alt, en: e.target.value } })}
                  className={cn(inputCls, "text-sm")}
                />
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span>
                    {img.width}×{img.height}
                  </span>
                  {multiple && (
                    <>
                      <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="admin-btn admin-btn-secondary px-2 py-1 text-xs">
                        ↑ Up
                      </button>
                      <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="admin-btn admin-btn-secondary px-2 py-1 text-xs">
                        ↓ Down
                      </button>
                    </>
                  )}
                  {!multiple && (
                    <button type="button" onClick={() => inputRef.current?.click()} className="admin-btn admin-btn-secondary px-2 py-1 text-xs">
                      Replace
                    </button>
                  )}
                  <button type="button" onClick={() => remove(i)} className="admin-btn admin-btn-danger px-2 py-1 text-xs">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-6 text-center text-sm transition",
          dragging ? "border-zinc-900 bg-zinc-50" : "border-zinc-300",
          !showDrop && "hidden",
        )}
      >
        <p className="text-zinc-600">{busy ? `Uploading ${busy}…` : multiple ? "Drop images here" : "Drop an image here"}</p>
        <button type="button" disabled={busy > 0} onClick={() => inputRef.current?.click()} className="admin-btn admin-btn-secondary">
          Choose {multiple ? "files" : "file"}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {uploadError ? (
        <p role="alert" className="text-sm text-red-600">{uploadError}</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        <p className="text-xs text-zinc-500">{hint ?? "JPG, PNG, WebP, GIF or AVIF. Large photos are resized automatically."}</p>
      )}
    </div>
  );
}
