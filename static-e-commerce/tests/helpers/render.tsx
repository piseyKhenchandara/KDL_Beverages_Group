import {
  render as rtlRender,
  type RenderOptions,
  type RenderResult,
} from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { CartProvider } from "@/lib/cart-context";
import { LocaleProvider } from "@/lib/locale-context";

// Re-export everything from @testing-library/react so tests can keep their
// existing imports.
export * from "@testing-library/react";

/**
 * Renders inside both the locale and cart providers, which most storefront
 * components need. Locale defaults to Khmer so existing tests that assert
 * Khmer strings keep working unchanged.
 */
function wrapper({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <CartProvider>{children}</CartProvider>
    </LocaleProvider>
  );
}

/** Drop-in replacement for `@testing-library/react`'s `render`. */
export function render(ui: ReactElement, options?: RenderOptions): RenderResult {
  return rtlRender(ui, { wrapper, ...options });
}

/**
 * Renders inside the locale + cart providers (explicit alias). Use this in tests
 * that need to be explicit about the providers.
 */
export function renderWithCart(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  return rtlRender(ui, { wrapper, ...options });
}
