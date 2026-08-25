"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { IconButton } from "@/components/ui/Button";
import { CloseIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useMdUp } from "@/lib/use-md-up";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Logo } from "./Logo";
import { products } from "@/lib/data/products";
import { formatUsd } from "@/lib/format";
import { searchMatchesProduct } from "@/lib/shop-filters";

export interface MobileHeaderProps {
  onOpenMenu: () => void;
  cartCount?: number;
}

function SearchBox({ isDesktop = false }: { isDesktop?: boolean }) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync search input with URL when visiting or navigating on /shop
  const trimmed = query.trim();
  const suggestions = trimmed.length > 0
    ? products.filter((p) => searchMatchesProduct(p, trimmed)).slice(0, 6)
    : [];

  const showDropdown = isOpen && trimmed.length > 0;

  function handleSearch(searchQuery: string) {
    const q = searchQuery.trim();
    setIsOpen(false);
    inputRef.current?.blur();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  function handleSelectProduct(slug: string) {
    setQuery("");
    setIsOpen(false);
    inputRef.current?.blur();
    router.push(`/product/${slug}`);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    handleSearch(query);
  }

  function onClear() {
    setQuery("");
    setIsOpen(false);
    inputRef.current?.focus();
  }

  return (
    <>
      {showDropdown && !isDesktop && (
        <div
          className="fixed inset-0 top-[108px] z-40 bg-black/25 backdrop-blur-[2px]"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
      <div
        ref={containerRef}
        className={cn("relative z-50", isDesktop ? "ml-auto min-w-0 flex-1 max-w-md" : "w-full")}
      >
        <form onSubmit={onSubmit} role="search">
          <div className="flex items-center gap-2 rounded-pill bg-surface-muted px-3.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/40 focus-within:shadow-sm">
            <button
              type="submit"
              aria-label={t.header.searchPlaceholder}
              className="grid size-6 shrink-0 place-items-center text-ink-faint transition-colors hover:text-ink"
            >
              <SearchIcon className="size-4.5" />
            </button>
            <input
              ref={inputRef}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setIsOpen(false);
                  inputRef.current?.blur();
                }
              }}
              placeholder={t.header.searchPlaceholder}
              aria-label={t.nav.search}
              className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear search"
                className="grid size-6 shrink-0 place-items-center rounded-full text-ink-faint transition-colors hover:bg-line hover:text-ink"
              >
                <CloseIcon className="size-3.5" />
              </button>
            )}
          </div>
        </form>

        {showDropdown && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-[65vh] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white py-1 shadow-2xl">
            {suggestions.length > 0 ? (
              <>
                <ul className="divide-y divide-line/40">
                  {suggestions.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(product.slug)}
                        className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-muted active:bg-mint/30"
                      >
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-surface-muted p-1">
                          {product.images?.[0] ? (
                            <Image
                              src={product.images[0]}
                              alt=""
                              fill
                              className="object-contain"
                              sizes="40px"
                            />
                          ) : (
                            <span className="grid size-full place-items-center">
                              <SearchIcon className="size-4 text-ink-faint" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">
                            {product.name[locale]}
                          </span>
                          <span className="text-xs font-semibold text-price">
                            {formatUsd(product.priceCents)}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line/60 p-1.5">
                  <button
                    type="button"
                    onClick={() => handleSearch(query)}
                    className="w-full rounded-lg bg-mint/60 py-2 text-center text-xs font-bold text-brand-dark transition-colors hover:bg-mint active:bg-mint"
                  >
                    {t.nav.search}: &ldquo;{trimmed}&rdquo; →
                  </button>
                </div>
              </>
            ) : (
              <div className="p-4 text-center">
                <p className="text-sm text-ink-soft">
                  {locale === "km"
                    ? `រកមិនឃើញទំនិញសម្រាប់ "${trimmed}" ទេ`
                    : `No products found for "${trimmed}"`}
                </p>
                <button
                  type="button"
                  onClick={() => handleSearch("")}
                  className="mt-2 inline-flex items-center gap-1 rounded-pill bg-mint px-3 py-1 text-xs font-semibold text-brand-dark transition-colors hover:bg-mint-deep"
                >
                  {t.nav.browseAll} →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export function MobileHeader({ onOpenMenu }: MobileHeaderProps) {
  const { t } = useLocale();
  const pathname = usePathname();
  const isMdUp = useMdUp();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const desktopNav = [
    { href: "/", label: t.nav.home },
    { href: "/shop", label: t.nav.shop },
    { href: "/cart", label: t.nav.cart },
  ] as const;

  if (isMdUp) {
    return (
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm md:border-x md:border-line">
        <div className="mx-auto flex h-16 items-center gap-4 px-5 shell-max lg:px-8">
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

          <SearchBox isDesktop />

          <LanguageSwitcher />
          <Link
            href="/profile"
            aria-label={t.nav.account}
            className="inline-flex size-11 items-center justify-center rounded-full bg-surface-muted text-ink transition-colors hover:bg-line"
          >
            <UserIcon className="size-5" strokeWidth={1.8} />
          </Link>
          <IconButton label={t.header.openMenu} onClick={onOpenMenu} className="-mr-1.5">
            <MenuIcon className="size-6" />
          </IconButton>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between px-3">
        <div className="flex items-center">
          <Logo size="sm" />
        </div>

        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <IconButton label={t.header.openMenu} onClick={onOpenMenu} className="-mr-1">
            <MenuIcon className="size-6" />
          </IconButton>
        </div>
      </div>

      <div className="px-3 pb-2.5">
        <SearchBox />
      </div>
    </header>
  );
}
