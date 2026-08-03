import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { km } from "@/lib/i18n/km";

export const metadata: Metadata = { title: km.cart.title };

export default function CartPage() {
  return <CartView />;
}
