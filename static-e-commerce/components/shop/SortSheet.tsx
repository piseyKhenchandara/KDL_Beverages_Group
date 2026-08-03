"use client";

import { BottomSheet } from "@/components/ui/BottomSheet";
import { CheckIcon } from "@/components/ui/icons";
import { km } from "@/lib/i18n/km";
import { SORT_KEYS } from "@/lib/shop-filters";
import type { SortKey } from "@/lib/types";

export interface SortSheetProps {
  open: boolean;
  onClose: () => void;
  value: SortKey;
  onChange: (next: SortKey) => void;
}

/** Single-choice sort picker. Selecting an option applies it and closes. */
export function SortSheet({ open, onClose, value, onChange }: SortSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title={km.shop.sortTitle}>
      <ul className="space-y-0.5">
        {SORT_KEYS.map((key) => {
          const selected = key === value;
          return (
            <li key={key}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(key)}
                className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-1 text-left text-sm hover:bg-surface-muted"
              >
                <span className={selected ? "font-semibold text-brand-dark" : ""}>
                  {km.shop.sortOptions[key]}
                </span>
                {selected && (
                  <CheckIcon className="size-5 shrink-0 text-brand-dark" strokeWidth={2.4} />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
