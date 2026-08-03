import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "brand" | "sale" | "muted" | "dark";

const toneClasses: Record<BadgeTone, string> = {
  brand: "bg-brand-dark text-white",
  sale: "bg-price text-white",
  muted: "bg-surface-muted text-ink-soft",
  dark: "bg-ink text-white",
};

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

/** Small pill label, e.g. `ថ្មី` or `-17%`. */
export function Badge({ tone = "brand", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[0.7rem] font-semibold leading-tight",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
