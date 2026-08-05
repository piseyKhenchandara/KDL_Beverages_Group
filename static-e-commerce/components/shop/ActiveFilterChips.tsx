"use client";

import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { categoryName } from "@/lib/data/categories";
import { formatUsd } from "@/lib/format";
import { km } from "@/lib/i18n/km";
import { hasActiveFilters, type ShopFilters } from "@/lib/shop-filters";

export interface ActiveFilterChipsProps {
  filters: ShopFilters;
  onChange: (next: ShopFilters) => void;
}

/** Removable summary of every narrowing filter, plus a clear-all. */
export function ActiveFilterChips({ filters, onChange }: ActiveFilterChipsProps) {
  if (!hasActiveFilters(filters)) return null;

  const chips: { key: string; label: string; clear: () => void }[] = [];

  for (const slug of filters.categories) {
    chips.push({
      key: `category-${slug}`,
      label: categoryName(slug),
      clear: () =>
        onChange({
          ...filters,
          categories: filters.categories.filter((s) => s !== slug),
        }),
    });
  }

  if (filters.query) {
    chips.push({
      key: "query",
      label: km.shop.searchLabel(filters.query),
      clear: () => onChange({ ...filters, query: "" }),
    });
  }

  if (filters.maxPriceCents !== null) {
    chips.push({
      key: "max",
      label: `≤ ${formatUsd(filters.maxPriceCents)}`,
      clear: () => onChange({ ...filters, maxPriceCents: null }),
    });
  }

  if (filters.minRating > 0) {
    chips.push({
      key: "rating",
      label: km.shop.ratingAndUp(filters.minRating),
      clear: () => onChange({ ...filters, minRating: 0 }),
    });
  }

  if (filters.inStockOnly) {
    chips.push({
      key: "stock",
      label: km.product.inStock,
      clear: () => onChange({ ...filters, inStockOnly: false }),
    });
  }

  if (filters.onSaleOnly) {
    chips.push({
      key: "sale",
      label: km.product.saleBadge,
      clear: () => onChange({ ...filters, onSaleOnly: false }),
    });
  }

  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-1 md:flex-wrap md:overflow-visible md:px-6 lg:px-8">
      {chips.map((chip) => (
        <Chip
          key={chip.key}
          active
          onRemove={chip.clear}
          removeLabel={km.shop.removeFilter(chip.label)}
          className="shrink-0"
        >
          {chip.label}
        </Chip>
      ))}
      <Button
        variant="ghost"
        size="sm"
        className="shrink-0 text-ink-soft"
        onClick={() =>
          onChange({
            ...filters,
            categories: [],
            maxPriceCents: null,
            minRating: 0,
            inStockOnly: false,
            onSaleOnly: false,
            query: "",
          })
        }
      >
        {km.shop.clearAll}
      </Button>
    </div>
  );
}
