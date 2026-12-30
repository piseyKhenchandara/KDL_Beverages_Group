"use client";

import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { MinusIcon, PlusIcon } from "./icons";

export interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  className?: string;
  showNumber?: boolean;
}

/**
 * Minus / value / plus control.
 *
 * Clamped to `[min, max]`; the buttons disable at the bounds rather than
 * silently no-opping, so the limit is visible.
 */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "md",
  className,
  showNumber = true,
}: QuantityStepperProps) {
  const { t } = useLocale();
  const atMin = value <= min;
  const atMax = value >= max;

  const button = cn(
    "grid place-items-center rounded-full text-ink transition-colors",
    "enabled:hover:bg-surface-muted disabled:opacity-35",
    size === "md" ? "size-9" : "size-8",
  );

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-ink px-1.5 py-0.5",
        className,
      )}
    >
      <button
        type="button"
        aria-label={t.product.decrease}
        disabled={atMin}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={button}
      >
        <MinusIcon className="size-4" strokeWidth={2.4} />
      </button>
      {showNumber && (
        <output
          aria-label={t.product.quantity}
          className={cn(
            "min-w-8 text-center font-semibold tabular-nums",
            size === "md" ? "text-sm" : "text-xs",
          )}
        >
          {value}
        </output>
      )}
      <button
        type="button"
        aria-label={t.product.increase}
        disabled={atMax}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={button}
      >
        <PlusIcon className="size-4" strokeWidth={2.4} />
      </button>
    </div>
  );
}
