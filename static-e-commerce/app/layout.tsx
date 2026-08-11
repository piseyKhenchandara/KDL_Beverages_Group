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

/**
 * An inline script that runs before React hydrates. It reads the stored
 * locale from localStorage and sets <html lang> immediately, so the value
 * React sees during hydration matches what the server rendered. This
 * prevents the "server sent km, client expected en" hydration mismatch.
 *
 * For a static export there is no server to read cookies, so the only way
 * to avoid the mismatch is to set `lang` before React mounts. The script
 * is tiny (~200 bytes) and synchronous, so it adds no visible delay.
 */
const localeDetectionScript = `
(function() {
  try {
    var locale = localStorage.getItem('locale');
    if (locale === 'km' || locale === 'en') {
      document.documentElement.lang = locale;
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="km" className={`${khmer.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeDetectionScript }} />
      </head>
      <body className="min-h-full bg-surface-muted text-ink md:bg-[linear-gradient(180deg,var(--color-surface-muted)_0%,#e8edf5_100%)]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
