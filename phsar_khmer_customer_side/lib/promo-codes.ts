/**
 * Mock discount codes. Purely presentational: there is no backend to validate
 * against, so one known code is accepted to demonstrate the applied state.
 */
export interface PromoCode {
  code: string;
  /** Fraction off the subtotal, e.g. 0.2 for 20%. */
  rate: number;
}

export const promoCodes: PromoCode[] = [{ code: "FRESH20", rate: 0.2 }];

/** Case-insensitive lookup. Returns null for anything unrecognised. */
export function findPromoCode(input: string): PromoCode | null {
  const normalised = input.trim().toUpperCase();
  return promoCodes.find((promo) => promo.code === normalised) ?? null;
}

/** Delivery is free above this subtotal, otherwise the flat fee below applies. */
export const FREE_DELIVERY_THRESHOLD_CENTS = 2000;
export const DELIVERY_FEE_CENTS = 150;

export interface OrderTotals {
  subtotalCents: number;
  discountCents: number;
  deliveryCents: number;
  totalCents: number;
}

/** Single source of truth for order arithmetic, shared by cart and checkout. */
export function calculateTotals(
  subtotalCents: number,
  promo: PromoCode | null,
): OrderTotals {
  const discountCents = promo ? Math.round(subtotalCents * promo.rate) : 0;
  const afterDiscount = subtotalCents - discountCents;
  const deliveryCents =
    afterDiscount === 0 || afterDiscount >= FREE_DELIVERY_THRESHOLD_CENTS
      ? 0
      : DELIVERY_FEE_CENTS;

  return {
    subtotalCents,
    discountCents,
    deliveryCents,
    totalCents: afterDiscount + deliveryCents,
  };
}
