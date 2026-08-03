import { cn } from "@/lib/cn";

export interface SkeletonProps {
  className?: string;
}

/** Neutral loading block. Pulse is disabled under `prefers-reduced-motion`. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-surface-muted", className)}
    />
  );
}

/** Card-shaped skeleton matching the product card footprint. */
export function ProductCardSkeleton() {
  return (
    <div className="rounded-card border border-line p-2.5">
      <Skeleton className="aspect-square w-full rounded-lg" />
      <Skeleton className="mt-2.5 h-2.5 w-12" />
      <Skeleton className="mt-2 h-3.5 w-full" />
      <Skeleton className="mt-1.5 h-3.5 w-2/3" />
      <div className="mt-2.5 flex items-center justify-between">
        <Skeleton className="h-4 w-14" />
        <Skeleton className="size-8 rounded-full" />
      </div>
    </div>
  );
}
