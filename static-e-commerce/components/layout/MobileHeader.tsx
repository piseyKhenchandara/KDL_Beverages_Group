"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { IconButton } from "@/components/ui/Button";
import { CartIcon, SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";
import { useMdUp } from "@/lib/use-md-up";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Logo } from "./Logo";
import { products } from "@/lib/data/products";
import { categories } from "@/lib/data/categories";
import { categoryToneBg, categoryToneLabel } from "@/lib/category-tone";

export interface MobileHeaderProps {
  onOpenMenu?: () => void;
  cartCount?: number;
}

export function MobileHeader({ cartCount = 0 }: MobileHeaderProps) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const isMdUp = useMdUp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = query.trim().length > 0
    ? products
        .filter((p) => p.name[locale].toLowerCase().includes(query.trim().toLowerCase()))
        .slice(0, 6)
    : [];

  function openSearch() {
    setSearchOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function closeSearch() {
    setSearchOpen(false);
    setQuery("");
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    closeSearch();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  function selectSuggestion(slug: string) {
    closeSearch();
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

  const searchBar = (
    <form onSubmit={onSubmit} role="search" className="relative flex-1 w-full">
      <div className="flex items-center gap-2 rounded-pill bg-surface-muted px-3.5 focus-within:ring-2 focus-within:ring-brand/40">
        <SearchIcon className="size-4.5 shrink-0 text-ink-faint" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && closeSearch()}
          onBlur={() => setTimeout(closeSearch, 150)}
          placeholder={t.header.searchPlaceholder}
          aria-label={t.nav.search}
          className="min-h-9 w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
        />
      </div>
      {suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-line bg-white shadow-xl">
          {suggestions.map((product, i) => (
            <li key={product.id} className={i !== 0 ? "border-t border-line" : ""}>
              <button
                type="button"
                onMouseDown={() => selectSuggestion(product.slug)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
              >
                <SearchIcon className="size-4 shrink-0 text-ink-faint" />
                <span className="text-sm text-ink">{product.name[locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );

  const categoryNav = (
    <nav aria-label={t.nav.browseAll} className="border-t border-line bg-white shadow-xl">
      <ul className="flex flex-col">
        {categories.map((category, i) => (
          <li key={category.slug} className={i !== 0 ? "border-t border-line" : ""}>
            <Link
              href={`/shop?category=${category.slug}`}
              onClick={closeSearch}
              className="flex w-full items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
            >
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full",
                  categoryToneBg[category.tone],
                )}
              >
                <Image
                  src={category.icon}
                  alt=""
                  width={28}
                  height={28}
                  className="size-5 object-contain"
                />
              </span>
              <span className={cn("text-sm font-semibold", categoryToneLabel[category.tone])}>
                {category.name[locale]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  if (isMdUp) {
    return (
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm md:border-x md:border-line">
        <div className="mx-auto flex h-16 items-center gap-4 px-5 shell-max lg:px-8">
          <Logo size="xs" />

          <div className="ml-auto flex min-w-0 items-center gap-2">
            {searchOpen ? (
              <div className="relative w-80">{searchBar}</div>
            ) : (
              <IconButton label={t.nav.search} onClick={openSearch}>
                <SearchIcon className="size-5" />
              </IconButton>
            )}
            <LanguageSwitcher />
            {cartButton}
          </div>
        </div>
        {searchOpen && categoryNav}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between px-3">
        <Logo size="xs" />
        <div className="flex items-center gap-1">
          <IconButton label={t.nav.search} onClick={openSearch}>
            <SearchIcon className="size-5" />
          </IconButton>
          <LanguageSwitcher />
          {cartButton}
        </div>
      </div>

      {searchOpen && (
        <>
          <div className="px-3 pb-2">
            {searchBar}
          </div>
          {categoryNav}
        </>
      )}
    </header>
  );
}
