import { cn } from "@/lib/utils";

/** Centered page-width wrapper used by every section. */
export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-350 px-6 md:px-12", className)}>{children}</div>;
}
