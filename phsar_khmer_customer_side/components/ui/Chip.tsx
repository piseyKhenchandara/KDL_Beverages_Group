"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CloseIcon } from "./icons";

export interface ChipProps {
  children: ReactNode;
  /** Renders the selected state. */
  active?: boolean;
  /** When provided, the chip becomes a toggle button. */
  onClick?: () => void;
  /** When provided, a remove affordance is appended. */
  onRemove?: () => void;
  /** Accessible name for the remove affordance. */
  removeLabel?: string;
  className?: string;
}

/**
 * Filter / tag chip. Renders as a button when interactive, and as a plain span
 * when it is only displaying state.
 */
export function Chip({
  children,
  active = false,
  onClick,
  onRemove,
  removeLabel,
  className,
}: ChipProps) {
  const shell = cn(
    "inline-flex min-h-9 items-center gap-1.5 rounded-pill px-3 text-sm font-medium transition-colors",
    active
      ? "bg-brand-dark text-white"
      : "border border-line-strong bg-surface text-ink hover:border-brand-dark",
    className,
  );

  const content = (
    <>
      <span className="truncate">{children}</span>
      {onRemove && (
        <span
          role="button"
          tabIndex={0}
          aria-label={removeLabel}
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              onRemove();
            }
          }}
          className={cn(
            "-mr-1 grid size-6 shrink-0 place-items-center rounded-full transition-colors",
            active ? "hover:bg-white/25" : "hover:bg-surface-muted",
          )}
        >
          <CloseIcon className="size-3.5" strokeWidth={2.4} />
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={shell}
      >
        {content}
      </button>
    );
  }

  return <span className={shell}>{content}</span>;
}
