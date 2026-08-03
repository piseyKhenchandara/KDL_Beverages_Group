"use client";

import { useState, type ReactNode } from "react";
import { CartProvider, useCart } from "@/lib/cart-context";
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
 * The column is capped at 520px and centred so the layout still reads as a
 * phone UI on a laptop — the design target is 390px and there is no desktop
 * treatment by design.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <CartProvider>
      <ShellChrome>{children}</ShellChrome>
    </CartProvider>
  );
}

/** Split out so it can read the cart context the provider above supplies. */
function ShellChrome({ children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount } = useCart();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col bg-surface md:border-x md:border-line">
      <AnnouncementBar />
      <MobileHeader onOpenMenu={() => setMenuOpen(true)} cartCount={itemCount} />

      <main className="flex-1 pb-tabbar">{children}</main>

      <BottomTabBar onOpenMenu={() => setMenuOpen(true)} cartCount={itemCount} />
      <CategoryDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}
