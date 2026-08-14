"use client";

import { useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useExitAnimation, useModalBehaviour } from "@/lib/use-overlay";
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
 * Mobile modal that slides up from the bottom edge.
 *
 * Behaviour (Escape, focus trap, scroll lock, focus restore) lives in
 * `useModalBehaviour` so the drawer can reuse it.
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
  const { mounted, closing } = useExitAnimation(open);
  const panelRef = useModalBehaviour<HTMLDivElement>(open && mounted, onClose);
  const titleId = useId();

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex flex-col justify-end">
      <div
        // Backdrop: covers the entire viewport with a semi-transparent scrim so
        // the sheet behind it cannot be seen or interacted with.
        aria-hidden="true"
        onClick={onClose}
        data-testid="sheet-backdrop"
        className={cn(
          "absolute inset-0 bg-ink/50",
          closing
            ? "animate-[fade-out_200ms_ease-in_forwards]"
            : "animate-[fade-in_200ms_ease-out]",
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "relative flex max-h-[85vh] w-full flex-col rounded-t-3xl bg-surface shadow-raised outline-none md:mx-auto md:mb-6 md:max-h-[80vh] md:max-w-lg md:rounded-3xl",
          closing
            ? "animate-[sheet-out_200ms_ease-in_forwards]"
            : "animate-[sheet-in_240ms_cubic-bezier(0.22,1,0.36,1)]",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-line-strong"
          />
          <h2 id={titleId} className="text-base font-semibold">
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

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {children}
        </div>

        {footer && (
          <div className="border-t border-line px-4 py-3 pb-safe">{footer}</div>
        )}
      </div>
    </div>,
    document.body,
  );
}
