import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "outline" | "ghost" | "dark" | "white";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-brand-dark text-white hover:bg-brand-deep active:bg-brand-deep",
  outline:
    "border border-line-strong bg-surface text-ink hover:border-brand-dark hover:text-brand-dark",
  ghost: "text-ink hover:bg-surface-muted",
  dark: "bg-ink text-white hover:bg-ink/90",
  // For use on coloured promo panels.
  white: "bg-surface text-ink shadow-card hover:bg-surface-muted",
};

const sizeClasses: Record<ButtonSize, string> = {
  // 40px — only for secondary actions in tight card layouts.
  sm: "min-h-10 gap-1.5 px-3.5 text-sm",
  // 44px — the default, matches the recommended minimum touch target.
  md: "min-h-11 gap-2 px-5 text-[0.95rem]",
  lg: "min-h-12 gap-2 px-6 text-base",
};

/** Shared class string, so links can be styled identically to buttons. */
export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  fullWidth = false,
  className?: string,
): string {
  return cn(
    "inline-flex items-center justify-center rounded-pill font-semibold",
    "transition-colors select-none",
    "disabled:pointer-events-none disabled:opacity-45",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, fullWidth, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}

/** A `next/link` that looks like a Button. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={buttonClasses(variant, size, fullWidth, className)}
      {...rest}
    >
      {children}
    </Link>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: icon-only controls have no text to name them. */
  label: string;
  children: ReactNode;
  tone?: "plain" | "brand" | "muted";
}

/** Square 44px icon-only control. */
export function IconButton({
  label,
  children,
  tone = "plain",
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors",
        "disabled:pointer-events-none disabled:opacity-45",
        tone === "plain" && "text-ink hover:bg-surface-muted",
        tone === "brand" && "bg-brand-dark text-white hover:bg-brand-deep",
        tone === "muted" && "bg-surface-muted text-ink hover:bg-line",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
