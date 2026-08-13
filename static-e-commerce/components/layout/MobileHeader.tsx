"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { IconButton } from "@/components/ui/Button";
import { CartIcon, MenuIcon, SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useMdUp } from "@/lib/use-md-up";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Logo } from "./Logo";

export interface MobileHeaderProps {
  onOpenMenu: () => void;
  /** Number of items in the cart; the badge is hidden at zero. */
  cartCount?: number;
}

/**
 * Sticky header.
 *
 * Phone layout is unchanged (two rows). From `md` up a single-row desktop chrome
 * replaces it — chosen via matchMedia so only one search landmark exists in the
 * accessibility tree.
 */
export function MobileHeader({ onOpenMenu, cartCount = 0 }: MobileHeaderProps) {
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const isMdUp = useMdUp();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const searchField = (
    <div className="flex items-center gap-2 rounded-pill bg-surface-muted px-3.5 focus-within:ring-2 focus-within:ring-brand/40">
      <SearchIcon className="size-4.5 shrink-0 text-ink-faint" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t.header.searchPlaceholder}
        aria-label={t.nav.search}
        className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
      />
    </div>
  );

  const cartButton = (
    <IconButton
      label={t.header.cartLabel}
      onClick={() => router.push("/cart")}
      className="relative"
    >
      <CartIcon className="size-6" />
      {cartCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-1 top-1 grid min-w-4.5 place-items-center rounded-full bg-price px-1 text-[0.65rem] font-bold leading-4 text-white"
        >
          {cartCount}
        </span>
      )}
    </IconButton>
  );

  const desktopNav = [
    { href: "/", label: t.nav.home },
    { href: "/shop", label: t.nav.shop },
    { href: "/cart", label: t.nav.cart },
  ] as const;

  if (isMdUp) {
    return (
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm md:border-x md:border-line">
        <div className="mx-auto flex h-16 items-center gap-4 px-5 shell-max lg:px-8">
          <IconButton label={t.header.openMenu} onClick={onOpenMenu} className="-ml-1.5">
            <MenuIcon className="size-6" />
          </IconButton>

          <Logo size="md" />

          <nav
            aria-label={t.nav.browseAll}
            className="ml-1 hidden items-center gap-1 lg:flex"
          >
            {desktopNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-pill px-3 py-1.5 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-mint text-brand-deep"
                    : "text-ink-soft hover:bg-surface-muted hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={onOpenMenu}
              className="rounded-pill px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
            >
              {t.nav.categories}
            </button>
          </nav>

          <form onSubmit={onSubmit} role="search" className="ml-auto min-w-0 flex-1 max-w-md">
            {searchField}
          </form>

          <LanguageSwitcher />
          {cartButton}
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="grid h-14 grid-cols-[auto_1fr_auto] items-center px-3">
        <div className="flex items-center">
          <IconButton label={t.header.openMenu} onClick={onOpenMenu} className="-ml-1.5">
            <MenuIcon className="size-6" />
          </IconButton>
        </div>

        <div className="flex justify-center">
          <Logo size="md" />
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {cartButton}
        </div>
      </div>

      <form onSubmit={onSubmit} role="search" className="px-3 pb-2.5">
        {searchField}
      </form>
    </header>
  );
}
