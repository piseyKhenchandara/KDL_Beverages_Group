"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tracks which child of a horizontal snap rail is currently centred, and
 * provides a programmatic scroll for dot indicators.
 *
 * Measures real child geometry rather than assuming `scrollLeft / clientWidth`,
 * so it stays correct with gaps, inline padding and partially peeking cards.
 */
export function useSnapIndex<T extends HTMLElement = HTMLDivElement>(
  count: number,
) {
  const railRef = useRef<T | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    let frame = 0;

    function measure() {
      const children = Array.from(rail!.children) as HTMLElement[];
      if (children.length === 0) return;

      const center = rail!.scrollLeft + rail!.clientWidth / 2;
      let closest = 0;
      let smallest = Number.POSITIVE_INFINITY;

      children.forEach((child, i) => {
        const childCenter =
          child.offsetLeft - children[0].offsetLeft + child.offsetWidth / 2;
        const distance = Math.abs(childCenter - center);
        if (distance < smallest) {
          smallest = distance;
          closest = i;
        }
      });

      setIndex(Math.max(0, Math.min(count - 1, closest)));
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }

    rail.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      rail.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [count]);

  const scrollToIndex = useCallback((target: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const children = Array.from(rail.children) as HTMLElement[];
    const child = children[target];
    if (!child) return;
    rail.scrollTo({
      left: child.offsetLeft - children[0].offsetLeft,
      behavior: "smooth",
    });
  }, []);

  return { railRef, index, scrollToIndex };
}
