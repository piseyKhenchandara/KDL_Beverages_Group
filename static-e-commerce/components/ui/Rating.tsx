import { cn } from "@/lib/cn";
import { formatRating } from "@/lib/format";
import { StarIcon } from "./icons";

export interface RatingProps {
  /** 0–5. */
  value: number;
  /** Show the numeric value in parentheses, e.g. `(4.8)`. */
  showValue?: boolean;
  /** Optional review count, rendered after the value. */
  reviewCount?: number;
  size?: "sm" | "md";
  className?: string;
}

const starSize = { sm: "size-3", md: "size-4" } as const;
const textSize = { sm: "text-[0.7rem]", md: "text-xs" } as const;

/**
 * Five-star display with fractional fill.
 *
 * Two stacked rows of stars — a grey row and a gold row clipped to the rating
 * percentage — so 4.6 renders as a genuine partial star rather than rounding.
 */
export function Rating({
  value,
  showValue = true,
  reviewCount,
  size = "sm",
  className,
}: RatingProps) {
  const clamped = Math.max(0, Math.min(5, value));
  const percent = (clamped / 5) * 100;

  const row = (tone: string) => (
    <div className={cn("flex w-max gap-0.5", tone)} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <StarIcon key={i} className={starSize[size]} />
      ))}
    </div>
  );

  return (
    <span
      className={cn("inline-flex items-center gap-1.5", className)}
      role="img"
      aria-label={`${formatRating(clamped)} / 5`}
    >
      <span className="relative inline-block">
        {row("text-line-strong")}
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${percent}%` }}
        >
          {row("text-star")}
        </span>
      </span>
      {showValue && (
        <span className={cn("text-ink-soft", textSize[size])}>
          ({formatRating(clamped)})
        </span>
      )}
      {reviewCount !== undefined && (
        <span className={cn("text-ink-faint", textSize[size])}>
          {reviewCount}
        </span>
      )}
    </span>
  );
}
