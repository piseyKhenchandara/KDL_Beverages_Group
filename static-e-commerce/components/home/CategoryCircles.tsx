import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { categories } from "@/lib/data/categories";
import { categoryToneBg } from "@/lib/category-tone";
import { cn } from "@/lib/cn";
import { km } from "@/lib/i18n/km";

/**
 * Horizontal rail of circular category shortcuts.
 *
 * Scrolls rather than wraps so the row height stays fixed as categories are
 * added, matching the reference layout.
 */
export function CategoryCircles() {
  return (
    <section className="pt-7">
      <SectionHeader
        title={km.sections.shopByCategory}
        href="/shop"
        className="px-4"
      />

      <ul className="no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
        {categories.map((category) => (
          <li key={category.slug} className="shrink-0 snap-start">
            <Link
              href={`/shop?category=${category.slug}`}
              className="flex w-[76px] flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  "grid size-[68px] place-items-center rounded-full transition-transform active:scale-95",
                  categoryToneBg[category.tone],
                )}
              >
                <Image
                  src={category.icon}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 object-contain"
                />
              </span>
              <span className="text-center text-xs font-medium leading-tight">
                {category.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
