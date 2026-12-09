"use client";

import { useEffect, useId, useState } from "react";
import { useFieldError } from "./AdminForm";
import { Field, inputCls } from "./fields";

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " e ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * URL slug, shared by both languages. For new items it follows the Italian
 * title until edited by hand.
 */
export function SlugInput({ defaultValue, sourceName, section, autoFill }: { defaultValue: string; sourceName: string; section: string; autoFill: boolean }) {
  const id = useId();
  const error = useFieldError("slug");
  const [value, setValue] = useState(defaultValue);
  const [touched, setTouched] = useState(!autoFill);

  useEffect(() => {
    if (touched) return;
    const source = document.querySelector<HTMLInputElement>(`[name="${sourceName}"]`);
    if (!source) return;
    const sync = () => setValue(slugify(source.value));
    source.addEventListener("input", sync);
    return () => source.removeEventListener("input", sync);
  }, [touched, sourceName]);

  return (
    <Field label="URL" name="slug" htmlFor={id} hint={<>jcnco.eu/{section}/<strong>{value || "…"}</strong>. Changing it later breaks existing links.</>}>
      <input
        id={id}
        name="slug"
        value={value}
        onChange={(e) => {
          setTouched(true);
          setValue(e.target.value.toLowerCase().replace(/\s+/g, "-"));
        }}
        aria-invalid={!!error || undefined}
        maxLength={100}
        className={inputCls}
      />
    </Field>
  );
}
