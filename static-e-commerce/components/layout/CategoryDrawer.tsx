"use client";

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { IconButton } from "@/components/ui/Button";
import {
  ChevronRightIcon,
  CloseIcon,
  PhoneIcon,
} from "@/components/ui/icons";
import { categories } from "@/lib/data/categories";
import { productsByCategory } from "@/lib/data/products";
import { categoryToneBg } from "@/lib/category-tone";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useExitAnimation, useModalBehaviour } from "@/lib/use-overlay";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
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

  const pageLinks = [
    { href: "/", label: t.nav.home },
    { href: "/profile", label: t.profile.title },
    { href: "/delivery", label: t.delivery.title },
    { href: "/delivery-progress", label: t.tracking.title },
    { href: "/shop", label: t.shop.title },
    { href: "/cart", label: t.cart.title },
    { href: "/checkout", label: t.checkout.title },
    { href: "/styleguide", label: t.common.styleguide },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        aria-hidden="true"
        onClick={onClose}
        data-testid="drawer-backdrop"
        className={cn(
          "absolute inset-0 bg-ink/45",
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
          "relative flex w-[84%] max-w-[320px] flex-col bg-surface shadow-raised outline-none md:max-w-[360px]",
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
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <h2
            id={titleId}
            className="px-4 pt-4 text-xs font-semibold uppercase tracking-wide text-ink-faint"
          >
            {t.nav.browseAll}
          </h2>

          <ul className="mt-1 px-2">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/shop?category=${category.slug}`}
                  onClick={onClose}
                  className="flex min-h-14 items-center gap-3 rounded-xl px-2 hover:bg-surface-muted"
                >
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-full",
                      categoryToneBg[category.tone],
                    )}
                  >
                    <Image
                      src={category.icon}
                      alt=""
                      width={36}
                      height={36}
                      className="size-9 object-contain"
                    />
                  </span>
                  <span className="flex-1 text-sm font-medium">{category.name[locale]}</span>
                  <span className="text-xs text-ink-faint">
                    {productsByCategory(category.slug).length}
                  </span>
                  <ChevronRightIcon className="size-4 shrink-0 text-ink-faint" />
                </Link>
              </li>
            ))}
          </ul>

          <hr className="mx-4 my-3 border-line" />

          <ul className="px-2 pb-4">
            {pageLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onClose}
                  className="flex min-h-12 items-center rounded-xl px-4 text-sm text-ink-soft hover:bg-surface-muted hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-line px-4 py-3 pb-safe">
          <LanguageSwitcher />
          <p className="mt-2 text-xs text-ink-faint">{t.header.needHelp}</p>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark">
            <PhoneIcon className="size-4" />
            {t.header.phone}
          </p>
        </div>
      </div>
    </div>
  );
}
