"use client";

import type { ReactNode } from "react";

/** KPI stat card — icon + large number + label. */
export function StatCard({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: string | number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-surface p-3.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-brand-dark">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-tight text-ink">{value}</p>
        <p className="truncate text-xs text-ink-faint">{label}</p>
      </div>
    </div>
  );
}
