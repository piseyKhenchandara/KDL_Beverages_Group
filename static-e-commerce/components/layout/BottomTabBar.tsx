"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CartIcon, GridIcon, HomeIcon, StoreIcon, UserIcon } from "@/components/ui/icons";
import type { IconProps } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";

export interface BottomTabBarProps {
  onOpenMenu: () => void;
  cartCount?: number;
}

interface Tab {
  label: string;
  Icon: (props: IconProps) => React.ReactElement;
  href?: string;
  /** Extra path prefixes that should also light this tab up. */
  alsoActiveFor?: string[];
  action?: "menu";
  badge?: boolean;
}

/**
 * Four thumb-reachable destinations.
 *
 * Deliberately no Account or Wishlist tab: those screens are out of scope for
 * this UI build, and a tab that goes nowhere reads worse than four that work.
 */
export function BottomTabBar({ onOpenMenu, cartCount = 0 }: BottomTabBarProps) {
  const { t } = useLocale();
  const pathname = usePathname();

  const tabs: Tab[] = [
    { label: t.nav.home, Icon: HomeIcon, href: "/" },
    {
      label: t.nav.shop,
      Icon: StoreIcon,
      href: "/shop",
      alsoActiveFor: ["/product"],
    },
    {
      label: t.nav.cart,
      Icon: CartIcon,
      href: "/cart",
      alsoActiveFor: ["/checkout"],
      badge: true,
    },
    {
      label: t.nav.account,
      Icon: UserIcon,
      href: "/profile",
    },
  ];

  function isActive(tab: Tab) {
    if (!tab.href) return false;
    if (tab.href === "/") return pathname === "/";
    if (pathname.startsWith(tab.href)) return true;
    return (tab.alsoActiveFor ?? []).some((prefix) => pathname.startsWith(prefix));
  }

  return (
    <nav
      aria-label={t.nav.menu}
      className="fixed bottom-0 left-1/2 z-[60] w-full max-w-[979px] -translate-x-1/2 border-t border-line bg-surface shadow-bar backdrop-blur-sm pb-safe md:hidden"
    >
      <ul className="flex">
        {tabs.map((tab) => {
          const active = isActive(tab);
          const inner = (
            <>
              <span className="relative">
                <tab.Icon
                  className="size-6"
                  strokeWidth={active ? 2.2 : 1.8}
                />
                {tab.badge && cartCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-1.5 grid min-w-4.5 place-items-center rounded-full bg-price px-1 text-[0.65rem] font-bold leading-4 text-white"
                  >
                    {cartCount}
                  </span>
                )}
              </span>
              <span className="text-[0.7rem] font-medium leading-none">
                {tab.label}
              </span>
            </>
          );

          const shell = cn(
            "flex min-h-14 w-full flex-col items-center justify-center gap-1 transition-all duration-200",
            active
              ? "text-brand-dark"
              : "text-ink-soft hover:text-ink",
          );

          return (
            <li key={tab.label} className="flex-1">
              {tab.href ? (
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={shell}
                >
                  <span className={cn(
                    "flex flex-col items-center justify-center gap-0.5 rounded-2xl px-4 py-1 transition-all duration-200",
                    active && "bg-mint shadow-sm",
                  )}>
                    {inner}
                  </span>
                </Link>
              ) : (
                <button type="button" onClick={onOpenMenu} className={shell}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
