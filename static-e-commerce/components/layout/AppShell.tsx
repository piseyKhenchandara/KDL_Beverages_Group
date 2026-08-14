"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { CartProvider, useCart } from "@/lib/cart-context";
import { LocaleProvider } from "@/lib/locale-context";
import { AnnouncementBar } from "./AnnouncementBar";
import { BottomTabBar } from "./BottomTabBar";
import { CategoryDrawer } from "./CategoryDrawer";
import { MobileHeader } from "./MobileHeader";

export interface AppShellProps {
  children: ReactNode;
}

/**
 * Frames every page and owns the drawer's open state.
 *
 * Mobile keeps the original phone-width column (520px). From `md` up the shell
 * opens to a real tablet/desktop storefront width via the shared `shell-max`
 * utility; the bottom tab bar is phone-only.
 */
export function AppShell({ children }: AppShellProps) {
  /* Remove simulator overlay elements injected by external tools. */
  useEffect(() => {
    function remove() {
      try {
        document
          .querySelectorAll(".simulator-pre-loader,.simulator")
          .forEach((n) => n.parentNode?.removeChild(n));
      } catch { /* ignore */ }
    }
    remove();
    const mo = new MutationObserver(remove);
    mo.observe(document.documentElement, { childList: true, subtree: true });
    const timer = setTimeout(() => mo.disconnect(), 5_000);
    return () => { mo.disconnect(); clearTimeout(timer); };
  }, []);

  return (
    <CartProvider>
      <LocaleProvider>
        <ShellChrome>{children}</ShellChrome>
      </LocaleProvider>
    </CartProvider>
  );
}

/** Split out so it can read the cart context the provider above supplies. */
function ShellChrome({ children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount } = useCart();
  const pathname = usePathname();
  // Checkout and cart are focused flows: no site chrome around them. The
  // driver app is a self-contained flow with its own header + tab bar.
  const isCheckout = pathname.startsWith("/checkout");
  const isCart = pathname.startsWith("/cart");
  const isDriver = pathname.startsWith("/driver");
  const hideChrome = isCheckout || isCart || isDriver;

  return (
    <div className="mx-auto flex min-h-dvh w-full shell-max flex-col bg-surface">
      {!hideChrome && (
        <AnnouncementBar />
      )}
      {!hideChrome && (
        <MobileHeader onOpenMenu={() => setMenuOpen(true)} cartCount={itemCount} />
      )}

      <main
        className={
          hideChrome ? "flex-1" : "flex-1 pb-tabbar md:pb-8"
        }
      >
        {children}
      </main>

      {!isCheckout && !isDriver && (
        <BottomTabBar onOpenMenu={() => setMenuOpen(true)} cartCount={itemCount} />
      )}
      <CategoryDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}
