"use client";

import { TagIcon } from "@/components/ui/icons";

/** foodpanda-style promo banner strip. */
export function PromoBanner({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-card bg-gradient-to-r from-brand to-brand-dark px-4 py-3.5 text-white shadow-card">
      <div className="relative z-10 flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/20">
          <TagIcon className="size-4" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          <p className="truncate text-xs text-white/80">{subtitle}</p>
        </div>
      </div>
      {/* Decorative circle */}
      <span className="pointer-events-none absolute -right-3 -top-3 size-16 rounded-full bg-white/10" />
    </div>
  );
}
