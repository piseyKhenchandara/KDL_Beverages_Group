"use client";

import Image from "next/image";
import { useLocale } from "@/lib/locale-context";

/**
 * Mint hero with the headline and subtitle.
 *
 * Mobile keeps the stacked layout. From `md` the copy and basket sit side by side.
 */
export function HeroBanner() {
  const { t } = useLocale();

  return (
    <section className="relative overflow-hidden bg-mint px-4 pt-7 md:px-6 lg:px-8 md:pt-10 lg:pt-12">
      <div className="md:grid md:grid-cols-2 md:items-center md:gap-8 lg:gap-12">
        <div className="md:pb-10">
          <h1 className="text-[1.75rem] font-bold leading-tight md:text-3xl lg:text-4xl lg:leading-tight">
            {t.hero.titleLine1}
            <br />
            <span className="text-brand-dark">{t.hero.titleLine2}</span>
          </h1>
          <p className="mt-2 text-sm text-ink-soft md:mt-3 md:text-base">
            {t.hero.subtitle}
          </p>
        </div>

        <Image
          src="/placeholders/hero-basket.svg"
          alt=""
          width={400}
          height={310}
          priority
          className="mx-auto mt-3 w-full max-w-[330px] md:mt-0 md:max-w-none lg:max-w-[420px]"
        />
      </div>
    </section>
  );
}
