"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/locale-context";
import { LeafIcon, ArrowRightIcon } from "@/components/ui/icons";

const messages = ["organicFoodsOrange", "organicFoodsBlue"] as const;
const INTERVAL_MS = 4000;

/**
 * Promo banner with gradient background, cycling messages, shimmer animation,
 * and decorative leaf flourishes. Sits above the sticky header.
 */
export function AnnouncementBar() {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % messages.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const msgKey = messages[index];

  return (
    <div
      className="relative flex min-h-10 items-center justify-center overflow-hidden bg-gradient-to-r from-brand-deep via-[#1a7a48] to-brand-deep px-4 py-2.5 text-white pt-safe md:px-6 lg:px-8"
      style={{
        backgroundImage: [
          "radial-gradient(circle at 15% 50%, rgba(255,255,255,0.06) 0%, transparent 50%)",
          "radial-gradient(circle at 85% 50%, rgba(255,255,255,0.05) 1px, transparent 1px)",
          "linear-gradient(to right, var(--color-brand-deep, #16603b), #1a7a48, var(--color-brand-deep, #16603b))",
        ].join(", "),
      }}
    >
      {/* Shimmer sweep */}
      <span
        className="pointer-events-none absolute inset-0 -skew-x-12 opacity-20"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 40%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0.4) 60%, transparent 100%)",
          animation: "shimmer 3.5s ease-in-out infinite",
        }}
        aria-hidden="true"
      />

      {/* Dot texture overlay */}
      <span
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
        aria-hidden="true"
      />

      {/* Content */}
      <p
        className="relative inline-flex items-center justify-center gap-2 text-sm font-semibold tracking-wide sm:text-base"
        suppressHydrationWarning
      >
        <LeafIcon className="size-4 shrink-0 opacity-80" strokeWidth={1.8} />

        <span
          key={msgKey}
          className="inline-block"
          style={{ animation: "banner-fade 0.45s ease-out" }}
        >
          {t.promo[msgKey]}
        </span>

        <span className="inline-flex items-center gap-1 text-white/80">
          <span className="hidden sm:inline">·</span>
          <span className="text-xs sm:text-sm font-medium">{t.promo.shopNow}</span>
          <ArrowRightIcon className="size-3.5 shrink-0" strokeWidth={2.2} />
        </span>
      </p>
    </div>
  );
}
