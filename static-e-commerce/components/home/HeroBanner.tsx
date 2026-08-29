"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";


const banners = [
  {
    src: "/banners/hero-basket.jpg",
    alt: "Fresh Meat and Poultry",
    href: "/shop?category=pre-cut-packaged",
  },
  {
    src: "/banners/herbs/organic-greens.jpg",
    alt: "Fresh Vegetables",
    href: "/shop?category=leafy-greens",
  },
  {
    src: "/banners/fruit/fresh-fruits.jpg",
    alt: "Fresh Fruits",
    href: "/shop?category=fruits",
  },
  {
    src: "/banners/second banner.webp",
    alt: "Best online deals",
    href: "/shop",
  },
] as const;

const MOBILE_BANNERS = banners;


/**
 * Hero banner — marquee on desktop, auto-advance every 3s on mobile with finger scroll support.
 */
export function HeroBanner() {
  const loop = [...banners, ...banners];
  const [mobileActive, setMobileActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const isScrolling = useRef(false);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mobile: advance one slide every 3s
  const goToMobile = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = ((index % MOBILE_BANNERS.length) + MOBILE_BANNERS.length) % MOBILE_BANNERS.length;
    setMobileActive(target);
    track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
  }, []);

  // Auto-scroll every 3s
  useEffect(() => {
    const id = setInterval(() => {
      if (isScrolling.current) return; // skip if user is scrolling
      setMobileActive((prev) => {
        const next = (prev + 1) % MOBILE_BANNERS.length;
        const track = trackRef.current;
        if (track) {
          track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
        }
        return next;
      });
    }, 3000);
    return () => clearInterval(id);
  }, []);

  // Detect manual scroll and update active dot
  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    isScrolling.current = true;
    if (scrollTimer.current) clearTimeout(scrollTimer.current);

    const index = Math.round(track.scrollLeft / track.clientWidth);
    setMobileActive(index);

    // Resume auto-scroll after 2s of no interaction
    scrollTimer.current = setTimeout(() => {
      isScrolling.current = false;
    }, 2000);
  }

  return (
    <section className="relative w-full">
      {/* Desktop: auto-scrolling marquee */}
      <div className="hidden md:block overflow-hidden relative">
        <div className="flex gap-1 animate-[marquee_20s_linear_infinite] hover:[animation-play-state:paused]">
          {loop.map((banner, i) => (
            <Link
              key={i}
              href={banner.href}
              className="relative flex-shrink-0 block w-[380px] h-[200px] overflow-hidden rounded-card"
            >
              <Image
                src={banner.src}
                alt={banner.alt}
                width={380}
                height={200}
                sizes="380px"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Link>
          ))}
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
          <div
            className="h-full bg-brand animate-[progress_20s_linear_infinite]"
            style={{ width: "100%" }}
          />
        </div>
      </div>

      {/* Mobile: finger scrollable + auto-advance every 3s */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="block md:hidden flex snap-x snap-mandatory overflow-x-auto no-scrollbar"
      >
        {MOBILE_BANNERS.map((banner, i) => (
          <Link
            key={i}
            href={banner.href}
            className="relative flex-shrink-0 block w-full snap-center"
          >
            <Image
              src={banner.src}
              alt={banner.alt}
              width={1200}
              height={500}
              priority={i === 0}
              sizes="100vw"
              style={{ width: "100%", height: "auto" }}
            />
          </Link>
        ))}
      </div>

      {/* Dot indicators (mobile) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 md:hidden">
        {MOBILE_BANNERS.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Slide ${i + 1}`}
            onClick={() => goToMobile(i)}
            className={`size-2 rounded-full transition-colors ${
              i === mobileActive ? "bg-white" : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
