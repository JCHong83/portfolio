"use client";

import { useTransition } from "react";

/** Runs a server action after a confirm() dialog, e.g. delete. */
export function ConfirmButton({
  action,
  confirmText,
  children,
  className = "admin-btn admin-btn-danger",
}: {
  action: () => Promise<void>;
  confirmText: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      onClick={() => {
        if (confirm(confirmText)) start(() => action());
      }}
    >
      {children}
    </button>
  );
}
