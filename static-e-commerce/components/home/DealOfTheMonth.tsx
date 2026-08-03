"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { Rating } from "@/components/ui/Rating";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowRightIcon } from "@/components/ui/icons";
import { dealEndsAt } from "@/lib/data/banners";
import { km } from "@/lib/i18n/km";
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
 * live time during prerender would guarantee a hydration mismatch. The first
 * tick is scheduled on the next frame so the placeholder is never visible for
 * more than a frame.
 */
export function DealOfTheMonth({ product }: DealOfTheMonthProps) {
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
    { label: km.countdown.days, value: remaining?.days ?? null },
    { label: km.countdown.hours, value: remaining?.hours ?? null },
    { label: km.countdown.minutes, value: remaining?.minutes ?? null },
    { label: km.countdown.seconds, value: remaining?.seconds ?? null },
  ];

  return (
    <section className="px-4 pt-7">
      <SectionHeader title={km.sections.dealOfTheMonth} />

      <div className="mt-3 overflow-hidden rounded-card border border-line bg-surface">
        <div className="bg-surface-muted p-4">
          <Image
            src={product.images[0]}
            alt={product.name}
            width={300}
            height={300}
            className="mx-auto h-40 w-auto object-contain"
          />
        </div>

        <div className="p-4">
          <h3 className="text-base font-bold leading-snug">{product.name}</h3>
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

          <p className="mt-3.5 text-xs font-medium text-ink-soft">
            {km.promo.endsIn}
          </p>
          <ul className="mt-1.5 flex gap-2">
            {units.map((unit) => (
              <li
                key={unit.label}
                className="flex-1 rounded-lg bg-surface-muted py-2 text-center"
              >
                <span className="block text-lg font-bold leading-none tabular-nums">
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
            className="mt-4"
          >
            {km.promo.shopNow}
            <ArrowRightIcon className="size-4" strokeWidth={2.2} />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
