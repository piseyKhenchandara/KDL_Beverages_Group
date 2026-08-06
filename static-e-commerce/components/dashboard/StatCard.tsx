"use client";

import type { ReactNode } from "react";

/** KPI stat card — icon + large number + label. foodpanda-style: bold, shadowed. */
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
    <div className="flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-card">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mint text-brand-dark">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-none text-ink">{value}</p>
        <p className="mt-0.5 truncate text-xs text-ink-faint">{label}</p>
      </div>
    </div>
  );
}
