"use client";

import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { categories } from "@/lib/data/categories";
import { categoryToneBg } from "@/lib/category-tone";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";

/**
 * Category shortcuts.
 *
 * Phone: horizontal snap rail (unchanged). Tablet/desktop: wrapping grid so
 * every category is visible without scrolling.
 */
export function CategoryCircles() {
  const { t, locale } = useLocale();
  return (
    <section className="pt-4 md:pt-6">
      <SectionHeader
        title={t.sections.shopByCategory}
        href="/shop"
        className="px-4 md:px-6 lg:px-8"
      />

      <ul className="mt-3 grid grid-cols-4 gap-3 px-4 md:grid-cols-4 md:gap-4 lg:grid-cols-6 xl:grid-cols-8 md:px-6 lg:px-8">
        {categories.map((category) => (
          <li key={category.slug}>
            <Link
              href={`/shop?category=${category.slug}`}
              className="flex flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  "grid size-[68px] place-items-center rounded-full transition-transform active:scale-95 md:size-20",
                  categoryToneBg[category.tone],
                )}
              >
                <Image
                  src={category.icon}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 object-contain md:size-14"
                />
              </span>
              <span className="text-center text-xs font-medium leading-tight md:text-sm">
                {category.name[locale]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
