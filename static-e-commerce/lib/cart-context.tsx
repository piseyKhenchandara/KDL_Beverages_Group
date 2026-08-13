"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { productById } from "@/lib/data/products";
import { calculateTotals, type OrderTotals, type PromoCode } from "@/lib/promo-codes";
import type { CartLine, Product, ProductVariant } from "@/lib/types";

export interface CartLineDetail extends CartLine {
  product: Product;
  variant: ProductVariant;
  /** Line total in cents, i.e. variant price × quantity. */
  totalCents: number;
}

export interface CartState {
  lines: CartLineDetail[];
  /** Total number of units across all lines. */
  itemCount: number;
  subtotalCents: number;
  /** Applied discount code, shared with checkout. */
  promo: PromoCode | null;
  totals: OrderTotals;
  add: (productId: string, variantId: string, quantity?: number) => void;
  setQuantity: (productId: string, variantId: string, quantity: number) => void;
  remove: (productId: string, variantId: string) => void;
  setPromo: (promo: PromoCode | null) => void;
  clear: () => void;
}

const CartContext = createContext<CartState | null>(null);

/**
 * Seeded so the cart screen always has something to show in a UI review.
 * Deliberately in-memory only: nothing is persisted and there is no backend.
 */
const seedLines: CartLine[] = [
  { productId: "p01", variantId: "v-1kg", quantity: 1 },
  { productId: "p02", variantId: "v-1pc", quantity: 2 },
  { productId: "p03", variantId: "v-1kg", quantity: 1 },
  { productId: "p05", variantId: "v-bunch", quantity: 3 },
  { productId: "p09", variantId: "v-bunch", quantity: 2 },
  { productId: "p12", variantId: "v-bunch", quantity: 1 },
  { productId: "p15", variantId: "v-1kg", quantity: 2 },
  { productId: "p19", variantId: "v-bunch", quantity: 1 },
];

function sameLine(line: CartLine, productId: string, variantId: string) {
  return line.productId === productId && line.variantId === variantId;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(seedLines);
  const [promo, setPromo] = useState<PromoCode | null>(null);

  const add = useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      setLines((current) => {
        const existing = current.find((line) => sameLine(line, productId, variantId));
        if (existing) {
          return current.map((line) =>
            sameLine(line, productId, variantId)
              ? { ...line, quantity: Math.min(99, line.quantity + quantity) }
              : line,
          );
        }
        return [...current, { productId, variantId, quantity }];
      });
    },
    [],
  );

  const setQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      setLines((current) =>
        quantity <= 0
          ? current.filter((line) => !sameLine(line, productId, variantId))
          : current.map((line) =>
              sameLine(line, productId, variantId)
                ? { ...line, quantity: Math.min(99, quantity) }
                : line,
            ),
      );
    },
    [],
  );

  const remove = useCallback((productId: string, variantId: string) => {
    setLines((current) =>
      current.filter((line) => !sameLine(line, productId, variantId)),
    );
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setPromo(null);
  }, []);

  const value = useMemo<CartState>(() => {
    // Resolve to full detail, dropping any line whose product or variant is gone.
    const detailed = lines.flatMap<CartLineDetail>((line) => {
      const product = productById.get(line.productId);
      if (!product) return [];
      const variant = product.variants.find((v) => v.id === line.variantId);
      if (!variant) return [];
      return [
        {
          ...line,
          product,
          variant,
          totalCents: variant.priceCents * line.quantity,
        },
      ];
    });

    const subtotalCents = detailed.reduce((sum, line) => sum + line.totalCents, 0);

    return {
      lines: detailed,
      itemCount: detailed.reduce((sum, line) => sum + line.quantity, 0),
      subtotalCents,
      promo,
      totals: calculateTotals(subtotalCents, promo),
      add,
      setQuantity,
      remove,
      setPromo,
      clear,
    };
  }, [lines, promo, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return context;
}
