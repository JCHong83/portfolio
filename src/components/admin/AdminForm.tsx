"use client";

import { createContext, useActionState, useContext, useEffect, useRef, startTransition } from "react";
import type { FormState } from "@/server/admin/form";
import { cn } from "@/lib/utils";

const ErrorsContext = createContext<Record<string, string>>({});
export const useFieldError = (name: string) => useContext(ErrorsContext)[name];

/**
 * Form wrapper for admin server actions. Submits via startTransition instead of
 * <form action>, because React resets a form after an action and would wipe
 * what was typed when validation fails.
 */
export function AdminForm({
  action,
  children,
  className,
  submitLabel = "Save",
  pendingLabel = "Saving…",
}: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  submitLabel?: string;
  pendingLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as FormState);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state]);

  return (
    <form
      noValidate
      className={cn("space-y-8", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      <ErrorsContext.Provider value={state.errors ?? {}}>{children}</ErrorsContext.Provider>

      <div ref={statusRef} className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-zinc-200 bg-white/95 px-4 py-4 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0">
        <button type="submit" disabled={pending} className="admin-btn admin-btn-primary">
          {pending ? pendingLabel : submitLabel}
        </button>
        {state.status !== "idle" && !pending && (
          <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-sm text-red-600" : "text-sm text-green-700"}>
            {state.message ?? (state.status === "success" ? "Saved." : "Please fix the highlighted fields.")}
          </p>
        )}
      </div>
    </form>
  );
}
