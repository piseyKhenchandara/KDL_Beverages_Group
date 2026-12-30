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
 * Product rail.
 *
 * Phone: horizontal snap (fixed card width). From `md` cards grow and more of
 * the rail is visible; from `lg` it becomes a multi-column grid.
 */
export function ProductCarousel({ title, href, products }: ProductCarouselProps) {
  if (products.length === 0) return null;

  return (
    <section className="pt-7 md:pt-9">
      {title && (
        <SectionHeader title={title} href={href} className="px-4 md:px-6 lg:px-8" />
      )}

      <ul className="no-scrollbar mt-3 flex snap-x gap-4 overflow-x-auto px-4 pb-1 md:gap-5 md:px-6 lg:grid lg:grid-cols-4 xl:grid-cols-5 lg:overflow-visible lg:gap-6 lg:px-8 lg:snap-none">
        {products.map((product) => (
          <li
            key={product.id}
            className="w-[152px] shrink-0 snap-start md:w-[180px] lg:w-auto lg:shrink"
          >
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
