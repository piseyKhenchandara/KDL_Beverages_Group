import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { CartProvider } from "@/lib/cart-context";

/** Renders inside the cart provider, which most storefront components need. */
export function renderWithCart(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  return render(ui, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    ),
    ...options,
  });
}
