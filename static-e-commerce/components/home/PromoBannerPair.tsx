"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { promoBanners } from "@/lib/data/banners";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useSnapIndex } from "@/lib/use-snap-index";

const toneClasses = {
  orange: "from-promo-orange to-promo-orange-deep",
  blue: "from-promo-blue to-promo-blue-deep",
} as const;

/**
 * Offer cards: swipeable rail on the phone, side-by-side from tablet up.
 */
export function PromoBannerPair() {
  const { t, locale } = useLocale();
  const banners = promoBanners(locale);
  const { railRef, index, scrollToIndex } = useSnapIndex<HTMLUListElement>(
    banners.length,
  );

  return (
    <section aria-label={t.promo.blackFridayLabel} className="pt-5 md:pt-7">
      <ul
        ref={railRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 md:grid md:grid-cols-2 md:overflow-visible md:px-6 lg:px-8 md:snap-none"
      >
        {banners.map((banner) => (
          <li key={banner.id} className="w-full shrink-0 snap-center md:w-auto md:shrink">
            <Link
              href={banner.href}
              className={cn(
                "relative flex h-36 items-center overflow-hidden rounded-card bg-gradient-to-br p-4 md:h-44 lg:h-48 md:p-5",
                toneClasses[banner.tone],
              )}
            >
              <div className="relative z-10 max-w-[56%]">
                <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-white/80">
                  {banner.label}
                </p>
                <p className="mt-1 text-base font-bold leading-snug text-white md:text-lg">
                  {banner.title}
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1 rounded-pill bg-surface px-3 py-1.5 text-xs font-semibold text-ink">
                  {banner.cta}
                  <ArrowRightIcon className="size-3.5" strokeWidth={2.2} />
                </span>
              </div>
              <Image
                src={banner.image}
                alt=""
                width={340}
                height={210}
                className="pointer-events-none absolute -right-1 bottom-0 w-[46%] md:w-[42%]"
              />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-2.5 flex justify-center gap-1.5 md:hidden">
        {banners.map((banner, i) => (
          <button
            key={banner.id}
            type="button"
            onClick={() => scrollToIndex(i)}
            aria-label={banner.title}
            aria-current={i === index ? "true" : undefined}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === index ? "w-5 bg-brand-dark" : "w-1.5 bg-line-strong",
            )}
          />
        ))}
      </div>
    </section>
  );
}
