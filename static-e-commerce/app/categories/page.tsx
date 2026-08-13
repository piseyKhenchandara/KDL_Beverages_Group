"use client";

import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/data/categories";
import { categoryToneBg, categoryToneLabel } from "@/lib/category-tone";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";

export default function CategoriesPage() {
  const { t, locale } = useLocale();

  return (
    <div className="min-h-dvh bg-surface">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 px-4 py-4 backdrop-blur-sm">
        <h1 className="text-lg font-bold text-ink">{t.nav.categories}</h1>
      </header>

      <main className="p-4">
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/shop?category=${category.slug}`}
                className="group flex flex-col items-center gap-3 rounded-2xl p-4 transition-all duration-200 hover:scale-105 hover:shadow-card"
              >
                <span
                  className={cn(
                    "grid size-20 place-items-center rounded-full shadow-sm transition-all duration-200 group-hover:shadow-md sm:size-24 md:size-28",
                    categoryToneBg[category.tone],
                  )}
                >
                  <Image
                    src={category.icon}
                    alt=""
                    width={128}
                    height={128}
                    className="size-20 object-contain sm:size-24 md:size-28"
                  />
                </span>
                <span
                  className={cn(
                 
                    "text-center text-sm font-bold leading-tight sm:text-base",
                    categoryToneLabel[category.tone],
                  )}
                >
                  {category.name[locale]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
