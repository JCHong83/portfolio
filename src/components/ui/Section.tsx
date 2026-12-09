import { cn } from "@/lib/utils";
import { Container } from "./Container";

const tones = {
  light: "bg-white text-brand-black",
  muted: "bg-zinc-50 text-brand-black",
  dark: "bg-brand-black text-white",
} as const;

/** Vertical rhythm + background tone for a page section. */
export function Section({
  id,
  tone = "light",
  className,
  children,
}: {
  id?: string;
  tone?: keyof typeof tones;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("py-20 md:py-32", tones[tone], className)}>
      <Container>{children}</Container>
    </section>
  );
}
