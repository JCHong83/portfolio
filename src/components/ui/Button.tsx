import Link from "next/link";
import { cn } from "@/lib/utils";

const variants = {
  /** Main call to action: accent background, black text. */
  primary: "bg-accent text-brand-black hover:bg-accent-hover",
  /** Solid black, for light backgrounds. */
  secondary: "bg-brand-black text-white hover:bg-zinc-800",
  /** Outlined, inherits text color (works on light and dark sections). */
  outline: "border border-current hover:bg-current/10",
} as const;

const sizes = {
  md: "px-6 py-3 text-xs",
  lg: "px-10 py-5 text-sm",
} as const;

type Style = { variant?: keyof typeof variants; size?: keyof typeof sizes; className?: string };

function classes({ variant = "primary", size = "md", className }: Style) {
  return cn(
    "focus-ring inline-flex items-center justify-center gap-3 font-bold uppercase tracking-[0.15em] transition-colors disabled:cursor-wait disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

/** Link styled as a button. External URLs (http, mailto, tel, wa.me) open correctly. */
export function ButtonLink({
  href,
  children,
  external,
  ...style
}: Style & { href: string; children: React.ReactNode; external?: boolean }) {
  if (external || /^(https?:|mailto:|tel:)/.test(href)) {
    const newTab = /^https?:/.test(href);
    return (
      <a
        href={href}
        className={classes(style)}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes(style)}>
      {children}
    </Link>
  );
}

export function Button({
  children,
  variant,
  size,
  className,
  ...props
}: Style & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={classes({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}
