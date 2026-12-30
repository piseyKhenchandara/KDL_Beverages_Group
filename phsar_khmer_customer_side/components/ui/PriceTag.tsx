import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";

export interface PriceTagProps {
  /** Current price in cents. */
  priceCents: number;
  /** Pre-discount price in cents; struck through when higher than `priceCents`. */
  originalPriceCents?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const priceSize = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-2xl",
} as const;

const originalSize = {
  sm: "text-[0.7rem]",
  md: "text-xs",
  lg: "text-sm",
} as const;

/**
 * Price display. The struck-through original only renders when it is genuinely
 * higher than the current price, so non-sale products never show a stray dash.
 */
export function PriceTag({
  priceCents,
  originalPriceCents,
  size = "sm",
  className,
}: PriceTagProps) {
  const onSale =
    originalPriceCents !== undefined && originalPriceCents > priceCents;

  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-1.5", className)}>
      <span className={cn("font-bold text-green-600", priceSize[size])}>
        {formatUsd(priceCents)}
      </span>
      {onSale && (
        <s className={cn("text-ink-faint", originalSize[size])}>
          {formatUsd(originalPriceCents)}
        </s>
      )}
    </span>
  );
}
