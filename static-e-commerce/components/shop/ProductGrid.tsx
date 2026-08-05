import Image from "next/image";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { km } from "@/lib/i18n/km";
import type { Product } from "@/lib/types";

export interface ProductGridProps {
  products: Product[];
  /** Rendered by the empty state; clears every active filter. */
  onClearFilters?: () => void;
}

/** Catalogue grid — 2 cols on phone, more columns as the shell widens. */
export function ProductGrid({ products, onClearFilters }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center">
        <Image
          src="/placeholders/empty-cart.svg"
          alt=""
          width={400}
          height={340}
          className="w-40 opacity-70"
        />
        <p className="mt-4 text-base font-semibold">{km.shop.emptyTitle}</p>
        <p className="mt-1 max-w-[15rem] text-sm text-ink-soft">
          {km.shop.emptyBody}
        </p>
        {onClearFilters && (
          <Button variant="outline" className="mt-5" onClick={onClearFilters}>
            {km.shop.clearAll}
          </Button>
        )}
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 px-4 md:grid-cols-3 md:gap-4 md:px-6 lg:grid-cols-4 xl:grid-cols-5 lg:px-8">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
