"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { IconButton } from "@/components/ui/Button";
import { CartIcon, MenuIcon, SearchIcon } from "@/components/ui/icons";
import { km } from "@/lib/i18n/km";
import { Logo } from "./Logo";

export interface MobileHeaderProps {
  onOpenMenu: () => void;
  /** Number of items in the cart; the badge is hidden at zero. */
  cartCount?: number;
}

/**
 * Sticky two-row header: identity + cart on top, search below.
 *
 * The search field is real, not decorative — it pushes `?q=` to the shop page,
 * which filters the catalogue.
 */
export function MobileHeader({ onOpenMenu, cartCount = 0 }: MobileHeaderProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="flex h-14 items-center gap-1 px-3">
        <IconButton label={km.header.openMenu} onClick={onOpenMenu} className="-ml-1.5">
          <MenuIcon className="size-6" />
        </IconButton>

        <Logo />

        <div className="ml-auto">
          <IconButton
            label={km.header.cartLabel}
            onClick={() => router.push("/cart")}
            className="-mr-1.5 relative"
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
        </div>
      </div>

      <form onSubmit={onSubmit} role="search" className="px-3 pb-2.5">
        <div className="flex items-center gap-2 rounded-pill bg-surface-muted px-3.5 focus-within:ring-2 focus-within:ring-brand/40">
          <SearchIcon className="size-4.5 shrink-0 text-ink-faint" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={km.header.searchPlaceholder}
            aria-label={km.nav.search}
            className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
          />
        </div>
      </form>
    </header>
  );
}
