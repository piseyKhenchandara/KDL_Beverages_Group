"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button, ButtonLink, IconButton } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { PriceTag } from "@/components/ui/PriceTag";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Rating } from "@/components/ui/Rating";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProductCardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import {
  ArrowRightIcon,
  CartIcon,
  FilterIcon,
  HeartIcon,
  SearchIcon,
  SortIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { km } from "@/lib/i18n/km";

/**
 * Living reference for the design system. Not linked from the storefront nav —
 * reachable at /styleguide — and safe to delete.
 */
export default function StyleguidePage() {
  const [qty, setQty] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeChips, setActiveChips] = useState<string[]>(["vegetables"]);
  const [removed, setRemoved] = useState<string[]>([]);

  function toggleChip(slug: string) {
    setActiveChips((current) =>
      current.includes(slug)
        ? current.filter((s) => s !== slug)
        : [...current, slug],
    );
  }

  return (
    <div className="mx-auto max-w-[430px] px-4 py-6">
      <h1 className="text-2xl font-bold">{km.common.styleguide}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        គ្រប់សមាសធាតុមូលដ្ឋានទាំងអស់សម្រាប់ត្រួតពិនិត្យរូបរាង
      </p>

      {/* ------------------------------------------------------------ colours */}
      <Block title="ពណ៌">
        <div className="grid grid-cols-4 gap-2">
          {[
            ["bg-brand", "brand"],
            ["bg-brand-dark", "dark"],
            ["bg-brand-deep", "deep"],
            ["bg-mint", "mint"],
            ["bg-ink", "ink"],
            ["bg-price", "price"],
            ["bg-star", "star"],
            ["bg-promo-orange", "orange"],
            ["bg-promo-blue", "blue"],
            ["bg-meat", "meat"],
            ["bg-surface-muted", "muted"],
            ["bg-line", "line"],
            ["bg-line-strong", "line+"],
          ].map(([klass, label]) => (
            <div key={label} className="text-center">
              <div
                className={`${klass} h-12 rounded-lg border border-line`}
              />
              <span className="mt-1 block text-[0.65rem] text-ink-soft">
                {label}
              </span>
            </div>
          ))}
        </div>
      </Block>

      {/* --------------------------------------------------------- typography */}
      <Block title="អក្សរ">
        <div className="space-y-1.5">
          <p className="text-2xl font-bold">ផលិតផលសរីរាង្គល្អបំផុត</p>
          <p className="text-lg font-semibold">បន្លែស្រស់ពីសួនកម្ពុជា</p>
          <p className="text-base">អត្ថបទធម្មតាសម្រាប់អានស្រួល</p>
          <p className="text-sm text-ink-soft">
            អត្ថបទរងពណ៌ស្រាល សម្រាប់ព័ត៌មានបន្ថែម
          </p>
          <p className="text-xs text-ink-faint">អត្ថបទតូចបំផុត $1.50</p>
        </div>
      </Block>

      {/* ------------------------------------------------------------ buttons */}
      <Block title="ប៊ូតុង">
        <div className="flex flex-wrap gap-2">
          <Button>{km.product.addToCart}</Button>
          <Button variant="outline">{km.promo.shopNow}</Button>
          <Button variant="ghost">{km.nav.back}</Button>
          <Button variant="dark">{km.checkout.placeOrder}</Button>
          <Button disabled>{km.product.outOfStock}</Button>
        </div>
        <div className="mt-3 rounded-card bg-brand-dark p-3">
          <Button variant="white" size="sm">
            {km.promo.shopNow}
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button size="sm">sm 40px</Button>
          <Button size="md">md 44px</Button>
          <Button size="lg">lg 48px</Button>
        </div>
        <Button fullWidth className="mt-3">
          {km.cart.checkout}
        </Button>
        <ButtonLink href="/styleguide" variant="outline" fullWidth className="mt-2">
          ButtonLink
        </ButtonLink>
        <div className="mt-3 flex gap-2">
          <IconButton label={km.nav.search}>
            <SearchIcon className="size-5" />
          </IconButton>
          <IconButton label={km.header.wishlistLabel} tone="muted">
            <HeartIcon className="size-5" />
          </IconButton>
          <IconButton label={km.header.cartLabel} tone="brand">
            <CartIcon className="size-5" />
          </IconButton>
          <IconButton label={km.product.remove} tone="muted">
            <TrashIcon className="size-5" />
          </IconButton>
        </div>
      </Block>

      {/* ------------------------------------------------------------- badges */}
      <Block title="ស្លាក">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{km.product.newBadge}</Badge>
          <Badge tone="sale">-17%</Badge>
          <Badge tone="muted">{km.product.outOfStock}</Badge>
          <Badge tone="dark">{km.promo.blackFridayLabel}</Badge>
        </div>
      </Block>

      {/* -------------------------------------------------------------- chips */}
      <Block title="ឈីប">
        <div className="flex flex-wrap gap-2">
          {[
            ["vegetables", "បន្លែស្រស់"],
            ["fruits", "ផ្លែឈើ"],
            ["meat", "សាច់"],
          ].map(([slug, label]) => (
            <Chip
              key={slug}
              active={activeChips.includes(slug)}
              onClick={() => toggleChip(slug)}
            >
              {label}
            </Chip>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            ["a", "បន្លែស្រស់"],
            ["b", "តម្លៃក្រោម $5"],
          ]
            .filter(([id]) => !removed.includes(id))
            .map(([id, label]) => (
              <Chip
                key={id}
                active
                onRemove={() => setRemoved((r) => [...r, id])}
                removeLabel={`${km.product.remove} ${label}`}
              >
                {label}
              </Chip>
            ))}
          {removed.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setRemoved([])}>
              {km.shop.clearAll}
            </Button>
          )}
        </div>
      </Block>

      {/* ------------------------------------------------------------ ratings */}
      <Block title="ការវាយតម្លៃ">
        <div className="space-y-2">
          {/* Rating is inline, so each sample needs its own block wrapper. */}
          <div>
            <Rating value={5} />
          </div>
          <div>
            <Rating value={4.8} />
          </div>
          <div>
            <Rating value={4.6} reviewCount={128} />
          </div>
          <div>
            <Rating value={3.2} size="md" />
          </div>
          <div>
            <Rating value={0} showValue={false} />
          </div>
        </div>
      </Block>

      {/* ------------------------------------------------------------- prices */}
      <Block title="តម្លៃ">
        <div className="space-y-2">
          <div>
            <PriceTag priceCents={299} originalPriceCents={399} />
          </div>
          <div>
            <PriceTag priceCents={99} />
          </div>
          <div>
            <PriceTag priceCents={12099} size="md" />
          </div>
          <div>
            <PriceTag priceCents={4999} originalPriceCents={6000} size="lg" />
          </div>
        </div>
      </Block>

      {/* ------------------------------------------------------------ stepper */}
      <Block title={km.product.quantity}>
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper value={qty} onChange={setQty} />
          <QuantityStepper value={qty} onChange={setQty} size="sm" max={5} />
          <span className="text-sm text-ink-soft">max 5 នៅខាងស្តាំ</span>
        </div>
      </Block>

      {/* -------------------------------------------------------------- sheet */}
      <Block title="សន្លឹកខាងក្រោម">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setSheetOpen(true)}>
            <FilterIcon className="size-4" />
            {km.shop.filter}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSheetOpen(true)}>
            <SortIcon className="size-4" />
            {km.shop.sort}
          </Button>
        </div>
      </Block>

      {/* ------------------------------------------------------ section header */}
      <Block title="ក្បាលផ្នែក">
        <SectionHeader title={km.sections.bestSeller} href="/shop" />
      </Block>

      {/* ---------------------------------------------------------- skeletons */}
      <Block title="ស្កេលេតុន">
        <div className="space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </Block>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={km.shop.filterTitle}
        footer={
          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={() => setSheetOpen(false)}>
              {km.shop.clearAll}
            </Button>
            <Button fullWidth onClick={() => setSheetOpen(false)}>
              {km.shop.apply}
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink-soft">
          សន្លឹកនេះបិទដោយប៊ូតុង Esc ការចុចលើផ្ទៃខាងក្រោយ ឬប៊ូតុងបិទ។
        </p>
        <div className="mt-3 space-y-2">
          {["បន្លែស្រស់", "ផ្លែឈើ", "សាច់", "ទឹកដោះគោ"].map((label) => (
            <label
              key={label}
              className="flex min-h-11 items-center gap-3 rounded-lg px-1 text-sm"
            >
              <input
                type="checkbox"
                className="size-5 accent-brand-dark"
                defaultChecked={label === "បន្លែស្រស់"}
              />
              {label}
            </label>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 border-b border-line pb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">
        {title}
      </h2>
      {children}
    </section>
  );
}
