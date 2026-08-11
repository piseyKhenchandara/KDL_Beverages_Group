"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FilterIcon, SortIcon } from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";
import {
  applyFilters,
  filtersFromParams,
  hasActiveFilters,
  paramsFromFilters,
  type ShopFilters,
} from "@/lib/shop-filters";
import type { SortKey } from "@/lib/types";
import { ActiveFilterChips } from "./ActiveFilterChips";
import { FilterSheet } from "./FilterSheet";
import { ProductGrid } from "./ProductGrid";
import { SortSheet } from "./SortSheet";

/**
 * Filterable catalogue.
 *
 * Filter state lives in the URL rather than component state, so a filtered view
 * is shareable, survives reload, and the browser back button steps through
 * filter changes. Must sit inside a Suspense boundary: `useSearchParams` opts
 * this subtree into client rendering on a prerendered route.
 */
export function ShopBrowser() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const results = useMemo(() => applyFilters(filters), [filters]);

  function update(next: ShopFilters) {
    const query = paramsFromFilters(next);
    router.push(query ? `/shop?${query}` : "/shop", { scroll: false });
  }

  function setSort(sort: SortKey) {
    update({ ...filters, sort });
    setSortOpen(false);
  }

  return (
    <div className="pb-8">
      {/* top offset: mobile two-row header ≈ 6.5rem; desktop single-row ≈ 4rem */}
      <div className="sticky top-[6.5rem] z-30 bg-surface/95 pb-2 pt-3 backdrop-blur-sm md:top-16">
        <div className="flex items-center gap-2 px-4 md:px-6 lg:px-8">
          <h1 className="flex-1 text-lg font-bold md:text-xl" suppressHydrationWarning>
          {t.shop.title}
        </h1>
          <p className="text-xs text-ink-soft md:text-sm">
            {t.shop.resultCount(results.length)}
          </p>
        </div>

        <div className="mt-2 flex gap-2 px-4 md:max-w-md md:px-6 lg:px-8">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={() => setFilterOpen(true)}
            className={hasActiveFilters(filters) ? "border-brand-dark text-brand-dark" : ""}
          >
            <FilterIcon className="size-4" />
            {t.shop.filter}
          </Button>
          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={() => setSortOpen(true)}
          >
            <SortIcon className="size-4" />
            {t.shop.sortOptions[filters.sort]}
          </Button>
        </div>
      </div>

      <div className="pt-2">
        <ActiveFilterChips filters={filters} onChange={update} />
      </div>

      <div className="pt-2">
        {/* Gives the grid a heading so the h1 -> h3 product titles do not skip a
            level. Visually redundant, hence sr-only. */}
        <h2 className="sr-only">{t.shop.resultsRegion}</h2>
        <ProductGrid
          products={results}
          onClearFilters={
            hasActiveFilters(filters)
              ? () => update({ ...filters, ...blankNarrowing })
              : undefined
          }
        />
      </div>

      <FilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        onApply={(next) => {
          update(next);
          setFilterOpen(false);
        }}
      />
      <SortSheet
        open={sortOpen}
        onClose={() => setSortOpen(false)}
        value={filters.sort}
        onChange={setSort}
      />
    </div>
  );
}

/** Everything except `sort`, which survives a clear-all. */
const blankNarrowing = {
  categories: [],
  maxPriceCents: null,
  minRating: 0,
  inStockOnly: false,
  onSaleOnly: false,
  query: "",
} satisfies Omit<ShopFilters, "sort">;
