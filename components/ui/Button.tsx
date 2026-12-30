import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The one button.
 *
 * `teal` is the public site's button: a flat teal pill. `accent` is the same
 * thing under the name older code uses. `outline` is the quieter one beside it,
 * and the rest are for the admin.
 *
 * Renders an <a> when given `href` (internal links go through next/link) and a
 * <button> otherwise, so callers never have to think about which element they
 * are getting.
 */

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

const variants = {
  accent: "rounded-full bg-teal text-white hover:bg-teal-deep",
  teal: "rounded-full bg-teal text-white hover:bg-teal-deep",
  brand: "bg-brand text-white hover:bg-brand-dark",
  navy: "bg-navy-deep text-white hover:bg-navy",
  outline:
    "border border-border bg-white text-navy-deep hover:border-brand hover:bg-brand/5 hover:text-brand",
  onDark:
    "rounded-full border border-white/30 text-white hover:border-white hover:bg-white/10",
  ghost: "text-ink-muted hover:bg-muted hover:text-navy-deep",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
} as const;

const sizes = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-[3.25rem] px-7 text-[15px]",
} as const;

/** The button's look, for a plain link that also has to do something when it is clicked. */
export const buttonClasses = (
  variant: keyof typeof variants,
  size: keyof typeof sizes,
  className?: string
) => cn(base, variants[variant], sizes[size], className);

export type ButtonProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  href?: string;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

export function Button({
  variant = "accent",
  size = "md",
  href,
  external,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(base, variants[variant], sizes[size], className);

  if (href) {
    if (external || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return (
        <a
          href={href}
          className={classes}
          {...(external || href.startsWith("http")
            ? { target: "_blank", rel: "noreferrer" }
            : {})}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}

export default Button;
