"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { IconButton } from "./Button";
import { CloseIcon } from "./icons";

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Sticky action row pinned to the bottom of the sheet. */
  footer?: ReactNode;
  className?: string;
}

/**
 * Full-screen portal overlay that renders above everything else in the DOM.
 *
 * Renders via `createPortal` to `document.body` so it escapes any parent
 * stacking context. The backdrop covers the full viewport and intercepts
 * clicks so the UI behind it cannot be interacted with while open.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  className,
}: BottomSheetProps) {
  const { t } = useLocale();
  const titleId = useId();
  const [mounted, setMounted] = useState(false);

  // Wait for hydration before rendering the portal.
  useEffect(() => setMounted(true), []);

  // Lock background scrolling while open.
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex flex-col justify-end">
      {/* Backdrop: full-viewport semi-transparent scrim */}
      <div
        className="absolute inset-0 bg-ink/50"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Sheet panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "relative flex max-h-[85vh] w-full flex-col rounded-t-3xl bg-surface shadow-raised outline-none md:mx-auto md:mb-6 md:max-h-[80vh] md:max-w-lg md:rounded-3xl",
          className,
        )}
      >
        {/* Handle + header */}
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 pt-3 pb-2">
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-line-strong"
          />
          <h2 id={titleId} className="text-base font-bold">
            {title}
          </h2>
          <IconButton
            label={t.nav.close}
            onClick={onClose}
            className="-mr-2 size-10"
          >
            <CloseIcon className="size-5" />
          </IconButton>
        </div>

        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {children}
        </div>

        {/* Sticky footer */}
        {footer && (
          <div className="shrink-0 border-t border-line px-4 py-3 pb-safe">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
