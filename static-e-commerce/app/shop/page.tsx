import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { km } from "@/lib/i18n/km";

export const metadata: Metadata = { title: km.shop.title };

/** Placeholder shown while the search-param-driven browser hydrates. */
function ShopSkeleton() {
  return (
    <div className="px-4 pt-4">
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    // `useSearchParams` inside ShopBrowser forces client rendering for this
    // subtree on a prerendered route, so the boundary is required.
    <Suspense fallback={<ShopSkeleton />}>
      <ShopBrowser />
    </Suspense>
  );
}
