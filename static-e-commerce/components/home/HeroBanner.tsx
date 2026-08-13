"use client";

import Image from "next/image";
import { LeafIcon, StarIcon, TruckIcon } from "@/components/ui/icons";
import { useLocale } from "@/lib/locale-context";

/**
 * Mint hero with the headline and subtitle.
 *
 * Mobile keeps the stacked layout. From `md` the copy and basket sit side by side.
 */
export function HeroBanner() {
  const { t } = useLocale();

  return (
    <section className="relative overflow-hidden bg-mint px-4 pt-3 pb-2 md:px-6 lg:px-8 md:pt-6 md:pb-4">
      {/* Decorative background: soft glow blobs + fading dot grid. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-16 -top-20 size-72 rounded-full bg-brand/20 blur-3xl" />
        <div className="absolute -left-20 bottom-0 size-64 rounded-full bg-mint-deep/70 blur-3xl" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, var(--color-brand) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
            maskImage:
              "radial-gradient(circle at 72% 35%, black, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(circle at 72% 35%, black, transparent 70%)",
            opacity: 0.4,
          }}
        />
      </div>

      <div className="relative md:grid md:grid-cols-2 md:items-center md:gap-8 lg:gap-12">
        <div className="md:pb-6">
          {/* Trust badge */}
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface/80 px-3 py-1.5 text-xs font-semibold text-brand-deep shadow-card">
            <LeafIcon className="size-4" strokeWidth={2} />
            {t.hero.trustBadge}
          </span>

          <h1 className="mt-1.5 text-[1.35rem] font-bold leading-tight md:text-3xl lg:text-4xl lg:leading-tight">
            {t.hero.titleLine1}
            <br />
            <span className="text-brand-dark">{t.hero.titleLine2}</span>
          </h1>
          <p className="mt-1 text-sm text-ink-soft md:mt-3 md:text-base">
            {t.hero.subtitle}
          </p>

          {/* Trust signals */}
          <ul className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 md:mt-5">
            <li className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
              <StarIcon className="size-4 text-star" strokeWidth={0} />
              4.9/5
            </li>
            <li className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
              <TruckIcon className="size-4 text-brand-dark" strokeWidth={1.8} />
              {t.hero.freeDelivery}
            </li>
          </ul>
        </div>

        <div className="relative mx-auto mt-2 w-full max-w-[260px] md:mt-0 md:max-w-none lg:max-w-[440px]">
          <div className="overflow-hidden rounded-2xl shadow-xl border border-white/50 bg-white/30 backdrop-blur-sm p-1.5 transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
            <Image
              src="/banners/hero-basket.jpg"
              alt=""
              width={500}
              height={375}
              priority
              className="h-auto w-full rounded-xl object-cover"
              style={{ animation: "float 6s ease-in-out infinite" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
