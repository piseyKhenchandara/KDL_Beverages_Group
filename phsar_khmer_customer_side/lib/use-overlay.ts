"use client";

import { useEffect, useRef, useState } from "react";

const EXIT_MS = 200;

/** True when the user has asked for reduced motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Keeps an overlay mounted long enough to play its exit animation.
 *
 * Returns `mounted` (render the overlay at all) and `closing` (swap the enter
 * animation for the exit one). Under reduced motion the exit is skipped so the
 * overlay disappears immediately.
 *
 * `closing` is derived during render rather than in an effect — the documented
 * "adjusting state when a prop changes" pattern — so the effect below only owns
 * the unmount timer.
 */
export function useExitAnimation(open: boolean) {
  const [previousOpen, setPreviousOpen] = useState(open);
  const [closing, setClosing] = useState(false);

  if (open !== previousOpen) {
    setPreviousOpen(open);
    setClosing(!open && !prefersReducedMotion());
  }

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => setClosing(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [closing]);

  return { mounted: open || closing, closing };
}

/**
 * Modal overlay plumbing shared by the bottom sheet and the category drawer:
 * Escape to close, a Tab focus trap, body scroll lock, initial focus, and
 * focus restoration to whatever opened it.
 */
export function useModalBehaviour<T extends HTMLElement>(
  active: boolean,
  onClose: () => void,
) {
  const panelRef = useRef<T | null>(null);
  const restoreTo = useRef<HTMLElement | null>(null);

  // Remember the trigger so focus can go back to it on close.
  useEffect(() => {
    if (active) {
      restoreTo.current = document.activeElement as HTMLElement | null;
    } else {
      restoreTo.current?.focus?.();
    }
  }, [active]);

  // Lock background scrolling while open.
  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [active]);

  // Move focus into the panel once it is on screen. Deferred to the next frame
  // so it doesn't steal the user's first tap on mobile (iOS Safari focus issue).
  useEffect(() => {
    if (!active) return;
    const panel = panelRef.current;
    if (!panel) return;
    const id = requestAnimationFrame(() => {
      const first = panel.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      (first ?? panel).focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [active]);

  // Escape closes; Tab cycles inside the panel.
  useEffect(() => {
    if (!active) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;

      if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && (current === first || current === panel)) {
        event.preventDefault();
        last.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [active, onClose]);

  return panelRef;
}
