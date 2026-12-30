"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClockIcon, TruckIcon, UserIcon } from "@/components/ui/icons";
import type { IconProps } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useLocale } from "@/lib/locale-context";

interface DriverTab {
  label: string;
  Icon: (props: IconProps) => React.ReactElement;
  href: string;
  /** Path prefixes that should also light this tab up. */
  alsoActiveFor?: string[];
}

/**
 * Shared chrome for the driver app: deep-green header with online status and
 * a three-tab bottom bar (Live / History / Account). The customer storefront
 * chrome is suppressed for /driver by AppShell.
 */
export default function DriverLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { t } = useLocale();
  const pathname = usePathname();

  const tabs: DriverTab[] = [
    { label: t.delivery.live, Icon: TruckIcon, href: "/driver" },
    { label: t.delivery.history, Icon: ClockIcon, href: "/driver/history" },
    { label: t.delivery.account, Icon: UserIcon, href: "/driver/account" },
  ];

  function isActive(tab: DriverTab) {
    if (tab.href === "/driver") return pathname === "/driver";
    if (pathname.startsWith(tab.href)) return true;
    return (tab.alsoActiveFor ?? []).some((prefix) => pathname.startsWith(prefix));
  }

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      {/* Deep green header bar */}
      <header className="sticky top-0 z-[50] bg-brand-dark text-white shadow-card">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-white">
              <TruckIcon className="size-5" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-bold leading-tight">
                {t.delivery.driverApp}
              </p>
              <p className="text-[0.7rem] text-white/70">
                {t.delivery.title}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-mint" />
            </span>
            {t.delivery.online}
          </span>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">{children}</div>

      {/* Bottom tab navigation */}
      <nav
        aria-label={t.nav.menu}
        className="fixed bottom-0 left-1/2 z-[60] w-full max-w-[979px] -translate-x-1/2 border-t border-line bg-surface shadow-bar pb-safe"
      >
        <ul className="flex">
          {tabs.map((tab) => {
            const active = isActive(tab);
            return (
              <li key={tab.label} className="flex-1">
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 w-full flex-col items-center justify-center gap-1 transition-all duration-200",
                    active ? "text-brand-dark" : "text-ink-soft hover:text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "flex flex-col items-center justify-center gap-0.5 rounded-2xl px-4 py-1 transition-all duration-200",
                      active && "bg-mint shadow-sm",
                    )}
                  >
                    <tab.Icon className="size-6" strokeWidth={active ? 2.2 : 1.8} />
                    <span className="text-[0.7rem] font-medium leading-none">
                      {tab.label}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
