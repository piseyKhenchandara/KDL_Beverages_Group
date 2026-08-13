"use client";

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { IconButton } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/icons";
import { categories } from "@/lib/data/categories";
import { categoryToneBg, categoryToneLabel } from "@/lib/category-tone";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useExitAnimation, useModalBehaviour } from "@/lib/use-overlay";
import { Logo } from "./Logo";

export interface CategoryDrawerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Left slide-in navigation, standing in for the reference design's desktop
 * mega-menu. Shows a live product count per category rather than fake
 * subcategories.
 */
export function CategoryDrawer({ open, onClose }: CategoryDrawerProps) {
  const { t, locale } = useLocale();
  const { mounted, closing } = useExitAnimation(open);
  const panelRef = useModalBehaviour<HTMLDivElement>(open && mounted, onClose);
  const titleId = useId();

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        aria-hidden="true"
        onClick={onClose}
        data-testid="drawer-backdrop"
        className={cn(
          "absolute inset-0 bg-ink/60",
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
          "relative flex w-full flex-col bg-surface shadow-raised outline-none",
          closing
            ? "animate-[drawer-out_200ms_ease-in_forwards]"
            : "animate-[drawer-in_240ms_cubic-bezier(0.22,1,0.36,1)]",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 pt-safe">
          <Logo size="md" />
          <IconButton label={t.nav.close} onClick={onClose} className="-mr-2">
            <CloseIcon className="size-5" />
          </IconButton>
        </div>

        <nav
          aria-label={t.nav.browseAll}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-20"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-faint">
              {t.nav.browseAll}
            </h2>
            <Link
              href="/shop"
              onClick={onClose}
              className="text-sm font-medium text-brand-dark hover:underline"
            >
              {t.nav.browseAll}
            </Link>
          </div>

          <ul className="mt-4 flex gap-4 overflow-x-auto overscroll-contain snap-x snap-mandatory">
            {categories.map((category) => (
              <li key={category.slug} className="snap-center flex-none w-24">
                <Link
                  href={`/shop?category=${category.slug}`}
                  onClick={onClose}
                  className="group flex flex-col items-center gap-2 rounded-2xl p-3 transition-all duration-200 hover:bg-surface-muted"
                >
                  <span
                    className={cn(
                      "grid size-20 place-items-center rounded-full shadow-sm transition-all duration-200 group-hover:shadow-md",
                      categoryToneBg[category.tone],
                    )}
                  >
                    <Image
                      src={category.icon}
                      alt=""
                      width={64}
                      height={64}
                      className="size-14 object-contain"
                    />
                  </span>
                  <span
                    className={cn(
                      "text-xs font-bold leading-tight text-center",
                      categoryToneLabel[category.tone],
                    )}
                  >
                    {category.name[locale]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

        </nav>

      </div>
    </div>
  );
}
