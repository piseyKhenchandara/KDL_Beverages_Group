import type { Metadata, Viewport } from "next";
import { Kantumruy_Pro } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

/**
 * Kantumruy Pro is a variable Khmer UI face. The `khmer` subset is what makes
 * the storefront legible — Latin-only fallbacks clip Khmer subscripts and
 * diacritics. `latin` is included for prices and Latin brand names.
 */
const khmer = Kantumruy_Pro({
  subsets: ["khmer", "latin"],
  variable: "--font-khmer",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Fresh Grocery — The freshest organic produce",
    template: "%s | Fresh Grocery",
  },
  description: "A Khmer-language UI demo storefront showcasing organic grocery design.",
};

// `viewport` is a separate export from `metadata` and is server-only.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#3bb77e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="km" className={`${khmer.variable} h-full antialiased`}>
      <body className="min-h-full bg-surface-muted text-ink md:bg-[linear-gradient(180deg,var(--color-surface-muted)_0%,#e8edf5_100%)]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
