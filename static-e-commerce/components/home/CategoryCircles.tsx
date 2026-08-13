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
    <section className="pt-3 pb-2 md:pt-6">
      <SectionHeader
        title={t.sections.shopByCategory}
        href="/shop"
        className="px-4 md:px-6 lg:px-8"
      />

      <ul className="mt-2 flex justify-center gap-6 px-4 md:gap-10 md:px-6 lg:px-8">
        {categories.map((category) => (
          <li key={category.slug}>
            <Link
              href={`/shop?category=${category.slug}`}
              className="flex flex-col items-center gap-2"
            >
              <span
                className={cn(
                  "grid size-[72px] place-items-center rounded-full transition-transform active:scale-95 md:size-[90px]",
                  categoryToneBg[category.tone],
                )}
              >
                <Image
                  src={category.icon}
                  alt=""
                  width={80}
                  height={80}
                  className="size-[68px] object-contain md:size-[100px]"
                />
              </span>
              <span className="text-center text-[0.7rem] font-medium leading-tight md:text-sm">
                {category.name[locale]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
