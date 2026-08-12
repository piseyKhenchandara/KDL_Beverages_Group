import type { Metadata, Viewport } from "next";
import { Kantumruy_Pro } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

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
    <html
      lang="km"
      translate="no"
      className={`${khmer.variable} h-full antialiased notranslate`}
      suppressHydrationWarning
    >
      <head />
      <body
        className="min-h-full bg-surface-muted text-ink md:bg-[linear-gradient(180deg,var(--color-surface-muted)_0%,#e8edf5_100%)]"
        suppressHydrationWarning
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
