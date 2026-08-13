"use client";

import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { useLocale } from "@/lib/locale-context";

export interface PromoPanelProps {
  title: string;
  /** Lowest price in the promoted range, in cents. */
  fromCents: number;
  href: string;
  image: string;
  tone: "green" | "meat";
}

const toneClasses = {
  green: "bg-gradient-to-b from-brand-dark to-brand-deep md:bg-gradient-to-r",
  meat: "bg-gradient-to-b from-meat to-meat-deep md:bg-gradient-to-r",
} as const;

/**
 * Full-width feature panel.
 *
 * Stacked on the phone; horizontal split from tablet so the illustration sits
 * beside the copy instead of under it.
 */
export function PromoPanel({
  title,
  fromCents,
  href,
  image,
  tone,
}: PromoPanelProps) {
  const { t } = useLocale();
  return (
    <section className="px-4 pt-7 md:px-6 md:pt-9 lg:px-8">
      <div
        className={cn(
          "relative overflow-hidden rounded-card px-5 pt-5 text-white md:flex md:items-center md:gap-6 md:px-8 md:py-6 lg:py-8",
          toneClasses[tone],
        )}
      >
        <div className="relative z-10 md:flex-1 md:min-w-0">
          <h2 className="max-w-[11rem] text-xl font-bold leading-snug md:max-w-sm md:text-2xl lg:text-3xl">
            {title}
          </h2>

          <p className="mt-2.5 text-sm text-white/85 md:text-base">
            {t.promo.startingFrom}{" "}
            <span className="text-lg font-bold text-white md:text-xl">
              {formatUsd(fromCents)}
            </span>
          </p>

          <ButtonLink href={href} variant="white" size="sm" className="mt-3.5">
            {t.promo.shopNow}
            <ArrowRightIcon className="size-4" strokeWidth={2.2} />
          </ButtonLink>
        </div>

        <div className="relative mx-auto mt-3 w-full max-w-[260px] md:mt-0 md:w-[42%] md:max-w-[320px] md:shrink-0">
          <div className="overflow-hidden rounded-xl shadow-lg border border-white/20">
            <Image
              src={image}
              alt=""
              width={400}
              height={280}
              className="h-auto w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
