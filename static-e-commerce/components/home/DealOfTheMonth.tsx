"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { Rating } from "@/components/ui/Rating";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowRightIcon } from "@/components/ui/icons";
import { dealEndsAt } from "@/lib/data/banners";
import { useLocale } from "@/lib/locale-context";
import type { Product } from "@/lib/types";

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function remainingUntil(iso: string): Remaining {
  const total = Math.max(0, new Date(iso).getTime() - Date.now());
  const seconds = Math.floor(total / 1000);
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

export interface DealOfTheMonthProps {
  product: Product;
}

/**
 * Countdown feature.
 *
 * The clock starts as `null` and is only filled in on the client: rendering a
 * live time during prerender would guarantee a hydration mismatch.
 * Mobile keeps the stacked card; tablet/desktop splits image and details.
 */
export function DealOfTheMonth({ product }: DealOfTheMonthProps) {
  const { t, locale } = useLocale();
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(remainingUntil(dealEndsAt));
    const frame = requestAnimationFrame(tick);
    const timer = window.setInterval(tick, 1000);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, []);

  const units: { label: string; value: number | null }[] = [
    { label: t.countdown.days, value: remaining?.days ?? null },
    { label: t.countdown.hours, value: remaining?.hours ?? null },
    { label: t.countdown.minutes, value: remaining?.minutes ?? null },
    { label: t.countdown.seconds, value: remaining?.seconds ?? null },
  ];

  return (
    <section className="px-4 pt-7 md:px-6 md:pt-9 lg:px-8">
      <SectionHeader title={t.sections.dealOfTheMonth} />

      <div className="mt-3 overflow-hidden rounded-card border border-line bg-surface md:grid md:grid-cols-2">
        <div className="bg-surface-muted p-4 md:flex md:items-center md:justify-center md:p-8">
          <Image
            src={product.images[0]}
            alt={product.name[locale]}
            width={300}
            height={300}
            className="mx-auto h-40 w-auto object-contain md:h-56 lg:h-64"
          />
        </div>

        <div className="p-4 md:flex md:flex-col md:justify-center md:p-6 lg:p-8">
          <h3 className="text-base font-bold leading-snug md:text-xl lg:text-2xl">
            {product.name[locale]}
          </h3>
          <div className="mt-1.5">
            <Rating value={product.rating} reviewCount={product.reviewCount} />
          </div>
          <div className="mt-1.5">
            <PriceTag
              priceCents={product.priceCents}
              originalPriceCents={product.originalPriceCents}
              size="md"
            />
          </div>

          <p className="mt-3.5 text-xs font-medium text-ink-soft md:mt-5">
            {t.promo.endsIn}
          </p>
          <ul className="mt-1.5 flex gap-2">
            {units.map((unit) => (
              <li
                key={unit.label}
                className="flex-1 rounded-lg bg-surface-muted py-2 text-center"
              >
                <span className="block text-lg font-bold leading-none tabular-nums md:text-xl">
                  {unit.value === null
                    ? "--"
                    : String(unit.value).padStart(2, "0")}
                </span>
                <span className="mt-1 block text-[0.65rem] text-ink-soft">
                  {unit.label}
                </span>
              </li>
            ))}
          </ul>

          <ButtonLink
            href={`/product/${product.slug}`}
            fullWidth
            className="mt-4 md:mt-6 md:max-w-xs"
          >
            {t.promo.shopNow}
            <ArrowRightIcon className="size-4" strokeWidth={2.2} />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
