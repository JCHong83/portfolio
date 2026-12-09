"use client";

import { useId, useState } from "react";
import { Markdown } from "@/components/Markdown";
import { cn } from "@/lib/utils";
import { useFieldError } from "./AdminForm";
import type { Localized, LocalizedList } from "@/server/db/schema";

export const inputCls =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-[15px] outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 aria-invalid:border-red-500";

export function Field({
  label,
  name,
  hint,
  htmlFor,
  children,
  className,
}: {
  label: React.ReactNode;
  name: string;
  hint?: React.ReactNode;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const error = useFieldError(name);
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-zinc-800">
        {label}
      </label>
      {children}
      {error ? <p className="text-sm text-red-600">{error}</p> : hint ? <p className="text-xs text-zinc-500">{hint}</p> : null}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "name"> & { label: React.ReactNode; name: string; hint?: React.ReactNode };

export function TextInput({ label, name, hint, className, ...props }: InputProps) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <Field label={label} name={name} hint={hint} htmlFor={id} className={className}>
      <input id={id} name={name} aria-invalid={!!error || undefined} className={inputCls} {...props} />
    </Field>
  );
}

type AreaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name"> & { label: React.ReactNode; name: string; hint?: React.ReactNode };

export function TextArea({ label, name, hint, className, rows = 4, ...props }: AreaProps) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <Field label={label} name={name} hint={hint} htmlFor={id} className={className}>
      <textarea id={id} name={name} rows={rows} aria-invalid={!!error || undefined} className={cn(inputCls, "resize-y")} {...props} />
    </Field>
  );
}

export function Checkbox({ label, name, defaultChecked, value }: { label: string; name: string; defaultChecked?: boolean; value?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[15px]">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="size-4 accent-zinc-900" />
      {label}
    </label>
  );
}

export function StatusSelect({ defaultValue }: { defaultValue: "draft" | "published" }) {
  const id = useId();
  return (
    <Field label="Status" name="status" htmlFor={id}>
      <select id={id} name="status" defaultValue={defaultValue} className={inputCls}>
        <option value="draft">Draft (not visible on the site)</option>
        <option value="published">Published</option>
      </select>
    </Field>
  );
}

// ---------------------------------------------------------------------------
// Bilingual fields. Both languages are always in the form; <LangTabs> hides
// one of them with CSS (see .lang-it / .lang-en in globals.css).
// ---------------------------------------------------------------------------

const LANGS = [
  { code: "it", label: "IT" },
  { code: "en", label: "EN" },
] as const;

export function LangTabs({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<"it" | "en">("it");
  return (
    <div data-lang={lang}>
      <div role="tablist" aria-label="Language" className="sticky top-14 z-10 -mx-4 mb-6 flex gap-1 border-b border-zinc-200 bg-white/95 px-4 py-2 backdrop-blur md:top-0">
        {LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            role="tab"
            aria-selected={lang === l.code}
            onClick={() => setLang(l.code)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition",
              lang === l.code ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100",
            )}
          >
            {l.code === "it" ? "Italiano" : "English"}
          </button>
        ))}
        <span className="ml-auto self-center text-xs text-zinc-500">Fields marked IT/EN are per language</span>
      </div>
      {children}
    </div>
  );
}

function LangBadge({ code }: { code: string }) {
  return <span className="ml-1.5 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600">{code.toUpperCase()}</span>;
}

export function LocalizedInput({ label, name, value, hint, maxLength = 200 }: { label: string; name: string; value: Localized; hint?: string; maxLength?: number }) {
  return (
    <>
      {LANGS.map((l) => (
        <div key={l.code} className={`lang-${l.code}`}>
          <TextInput label={<>{label}<LangBadge code={l.code} /></>} name={`${name}.${l.code}`} defaultValue={value[l.code]} hint={hint} maxLength={maxLength} />
        </div>
      ))}
    </>
  );
}

export function LocalizedTextArea({ label, name, value, hint, rows = 3, maxLength = 1000 }: { label: string; name: string; value: Localized; hint?: string; rows?: number; maxLength?: number }) {
  return (
    <>
      {LANGS.map((l) => (
        <div key={l.code} className={`lang-${l.code}`}>
          <TextArea label={<>{label}<LangBadge code={l.code} /></>} name={`${name}.${l.code}`} defaultValue={value[l.code]} hint={hint} rows={rows} maxLength={maxLength} />
        </div>
      ))}
    </>
  );
}

export function LocalizedList({ label, name, value, hint }: { label: string; name: string; value: LocalizedList; hint?: string }) {
  return (
    <LocalizedTextArea label={label} name={name} value={{ it: value.it.join("\n"), en: value.en.join("\n") }} hint={hint ?? "One item per line."} rows={5} maxLength={10_000} />
  );
}

/** Markdown textarea with a Write / Preview toggle, per language. */
export function LocalizedMarkdown({ label, name, value, rows = 12 }: { label: string; name: string; value: Localized; rows?: number }) {
  return (
    <>
      {LANGS.map((l) => (
        <div key={l.code} className={`lang-${l.code}`}>
          <MarkdownInput label={label} name={`${name}.${l.code}`} defaultValue={value[l.code]} rows={rows} lang={l.code} />
        </div>
      ))}
    </>
  );
}

function MarkdownInput({ label, name, defaultValue, rows, lang }: { label: string; name: string; defaultValue: string; rows: number; lang: string }) {
  const id = useId();
  const error = useFieldError(name);
  const [text, setText] = useState(defaultValue);
  const [preview, setPreview] = useState(false);
  return (
    <Field
      label={<>{label}<LangBadge code={lang} /></>}
      name={name}
      htmlFor={id}
      hint={
        <>
          Markdown: <code>## Heading</code>, <code>**bold**</code>, <code>- list</code>, <code>[link](https://…)</code>
        </>
      }
    >
      <div className="flex gap-1 text-xs">
        {(["Write", "Preview"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setPreview(m === "Preview")}
            className={cn("rounded px-2 py-1", preview === (m === "Preview") ? "bg-zinc-200 font-medium" : "text-zinc-500 hover:bg-zinc-100")}
          >
            {m}
          </button>
        ))}
      </div>
      {/* The textarea stays mounted (hidden) in preview so its value is submitted. */}
      <textarea
        id={id}
        name={name}
        rows={rows}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-invalid={!!error || undefined}
        maxLength={50_000}
        className={cn(inputCls, "resize-y font-mono text-sm", preview && "hidden")}
      />
      {preview && (
        <div className="min-h-40 rounded-md border border-zinc-200 bg-zinc-50 p-4">
          {text.trim() ? <Markdown>{text}</Markdown> : <p className="text-sm text-zinc-400">Nothing to preview.</p>}
        </div>
      )}
    </Field>
  );
}
