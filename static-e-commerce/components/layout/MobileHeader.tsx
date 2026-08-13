"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { IconButton } from "@/components/ui/Button";
import { CartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useMdUp } from "@/lib/use-md-up";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Logo } from "./Logo";
import { products } from "@/lib/data/products";

export interface MobileHeaderProps {
  onOpenMenu: () => void;
  cartCount?: number;
}

export function MobileHeader({ onOpenMenu, cartCount = 0 }: MobileHeaderProps) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const isMdUp = useMdUp();

  const suggestions = query.trim()
    .toLowerCase()
    .split(/\s+/)
        .every((word) => word.length > 0)
    ? products
        .filter((p) =>
          p.name[locale].toLowerCase().includes(query.trim().toLowerCase()),
        )
        .slice(0, 6)
    : [];

  const showSuggestions = focused && query.trim().length > 0 && suggestions.length > 0;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    setFocused(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  function selectSuggestion(slug: string) {
    setQuery("");
    setFocused(false);
    router.push(`/product/${slug}`);
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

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
          </nav>

          <form onSubmit={onSubmit} role="search" className="ml-auto min-w-0 flex-1 max-w-md">
            <div className="relative">
              <div className="flex items-center gap-2 rounded-pill bg-surface-muted px-3.5 focus-within:ring-2 focus-within:ring-brand/40">
                <SearchIcon className="size-4.5 shrink-0 text-ink-faint" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setTimeout(() => setFocused(false), 200)}
                  placeholder={t.header.searchPlaceholder}
                  aria-label={t.nav.search}
                  className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
                />
              </div>
              {showSuggestions && (
                <ul className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-card border border-line bg-surface py-1 shadow-lg">
                  {suggestions.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onMouseDown={() => selectSuggestion(product.slug)}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-surface-muted"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded bg-surface-muted">
                          <SearchIcon className="size-4 text-ink-faint" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {product.name[locale]}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </form>

          <LanguageSwitcher />
          <Link
            href="/profile"
            aria-label={t.nav.account}
            className="inline-flex size-11 items-center justify-center rounded-full bg-surface-muted text-ink transition-colors hover:bg-line"
          >
            <UserIcon className="size-5" strokeWidth={1.8} />
          </Link>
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
        <div className="relative">
          <div className="flex items-center gap-2 rounded-pill bg-surface-muted px-3.5 focus-within:ring-2 focus-within:ring-brand/40">
            <SearchIcon className="size-4.5 shrink-0 text-ink-faint" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 200)}
              placeholder={t.header.searchPlaceholder}
              aria-label={t.nav.search}
              className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
            />
          </div>
          {showSuggestions && (
            <ul className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-card border border-line bg-surface py-1 shadow-lg">
              {suggestions.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onMouseDown={() => selectSuggestion(product.slug)}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-surface-muted"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded bg-surface-muted">
                      <SearchIcon className="size-4 text-ink-faint" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {product.name[locale]}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </form>
    </header>
  );
}
