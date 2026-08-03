import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Product } from "@/lib/types";

export interface ProductCarouselProps {
  title?: string;
  /** Adds a "view all" link next to the title. */
  href?: string;
  products: Product[];
}

/**
 * Horizontal snap rail of product cards.
 *
 * Scrolling beats wrapping here: it keeps section heights predictable on a
 * phone and lets a section show eight products without eating the whole screen.
 */
export function ProductCarousel({ title, href, products }: ProductCarouselProps) {
  if (products.length === 0) return null;

  return (
    <section className="pt-7">
      {title && <SectionHeader title={title} href={href} className="px-4" />}

      <ul className="no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
        {products.map((product) => (
          <li key={product.id} className="w-[152px] shrink-0 snap-start">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
