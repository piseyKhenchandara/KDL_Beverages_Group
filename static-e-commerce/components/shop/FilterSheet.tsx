"use client";

import { useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Rating } from "@/components/ui/Rating";
import { categories } from "@/lib/data/categories";
import { formatUsd } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";
import {
  PRICE_CEILING_CENTS,
  type ShopFilters,
} from "@/lib/shop-filters";
import type { CategorySlug } from "@/lib/types";

export interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  filters: ShopFilters;
  onApply: (next: ShopFilters) => void;
}

/**
 * Filter editor.
 *
 * Edits a local draft and only commits on apply, so half-finished criteria never
 * churn the URL or the grid.
 */
export function FilterSheet({ open, onClose, filters, onApply }: FilterSheetProps) {
  const { t, locale } = useLocale();
  const [draft, setDraft] = useState(filters);
  const [wasOpen, setWasOpen] = useState(open);

  // Re-sync the draft each time the sheet opens, in case the URL changed
  // underneath. Derived during render rather than in an effect (the eslint
  // set-state-in-effect rule, and it avoids a wasted render pass).
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(filters);
  }

  function toggleCategory(slug: CategorySlug) {
    setDraft((current) => ({
      ...current,
      categories: current.categories.includes(slug)
        ? current.categories.filter((s) => s !== slug)
        : [...current.categories, slug],
    }));
  }

  const maxPrice = draft.maxPriceCents ?? PRICE_CEILING_CENTS;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t.shop.filterTitle}
      footer={
        <div className="flex gap-2">
          <Button
            variant="outline"
            fullWidth
            onClick={() =>
              setDraft({
                ...draft,
                categories: [],
                maxPriceCents: null,
                minRating: 0,
                inStockOnly: false,
                onSaleOnly: false,
              })
            }
          >
            {t.shop.clearAll}
          </Button>
          <Button fullWidth onClick={() => onApply(draft)}>
            {t.shop.apply}
          </Button>
        </div>
      }
    >
      <fieldset>
        <legend className="text-sm font-semibold">{t.shop.filterCategory}</legend>
        <div className="mt-2 space-y-0.5">
          {categories.map((category) => (
            <label
              key={category.slug}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 text-sm"
            >
              <input
                type="checkbox"
                checked={draft.categories.includes(category.slug)}
                onChange={() => toggleCategory(category.slug)}
                className="size-5 accent-brand-dark"
              />
              {category.name[locale]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">{t.shop.filterPrice}</legend>
        <label className="mt-2 block text-xs text-ink-soft" htmlFor="max-price">
          {t.shop.maxPrice}: {formatUsd(maxPrice)}
        </label>
        <input
          id="max-price"
          type="range"
          min={100}
          max={PRICE_CEILING_CENTS}
          step={100}
          value={maxPrice}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              maxPriceCents:
                Number(event.target.value) >= PRICE_CEILING_CENTS
                  ? null
                  : Number(event.target.value),
            }))
          }
          className="mt-2 h-11 w-full accent-brand-dark"
        />
      </fieldset>

      <fieldset className="mt-3">
        <legend className="text-sm font-semibold">{t.shop.filterRating}</legend>
        <div className="mt-2 space-y-0.5">
          {[0, 4, 4.5].map((value) => (
            <label
              key={value}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 text-sm"
            >
              <input
                type="radio"
                name="min-rating"
                checked={draft.minRating === value}
                onChange={() =>
                  setDraft((current) => ({ ...current, minRating: value }))
                }
                className="size-5 accent-brand-dark"
              />
              {value === 0 ? (
                t.shop.ratingAny
              ) : (
                <>
                  <Rating value={value} showValue={false} />
                  <span>{t.shop.ratingAndUp(value)}</span>
                </>
              )}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">
          {t.shop.filterAvailability}
        </legend>
        <div className="mt-2 space-y-0.5">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 text-sm">
            <input
              type="checkbox"
              checked={draft.inStockOnly}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  inStockOnly: event.target.checked,
                }))
              }
              className="size-5 accent-brand-dark"
            />
            {t.shop.inStockOnly}
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 text-sm">
            <input
              type="checkbox"
              checked={draft.onSaleOnly}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  onSaleOnly: event.target.checked,
                }))
              }
              className="size-5 accent-brand-dark"
            />
            {t.shop.onSaleOnly}
          </label>
        </div>
      </fieldset>
    </BottomSheet>
  );
}
