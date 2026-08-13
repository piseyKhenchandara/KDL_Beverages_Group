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
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function remove(){try{document.querySelectorAll(".simulator-pre-loader,.simulator").forEach(function(n){n.parentNode&&n.parentNode.removeChild(n);});}catch(e){}}remove();if("MutationObserver" in window){var mo=new MutationObserver(remove);mo.observe(document.documentElement,{childList:true,subtree:true});setTimeout(function(){mo.disconnect();},5000);}})();`,
          }}
        />
      </head>
      <body
        className="min-h-full bg-surface-muted text-ink md:bg-[linear-gradient(180deg,var(--color-surface-muted)_0%,#e8edf5_100%)]"
        suppressHydrationWarning
      ><AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

