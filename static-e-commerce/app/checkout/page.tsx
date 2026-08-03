import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { km } from "@/lib/i18n/km";

export const metadata: Metadata = { title: km.checkout.title };

export default function CheckoutPage() {
  return <CheckoutFlow />;
}
