import { cn } from "@/lib/utils";

/** Small monospace label above a heading, e.g. "Servizi — 01". */
export function Eyebrow({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn("font-mono-tech mb-6 block", className)}>{children}</span>;
}
