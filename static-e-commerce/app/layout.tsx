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
    default: "ផ្សារខ្មែរ (Phsar Khmer) — ផលិតផលស្រស់ និងតំណាងចែកចាយ ជីប ម៉ុង",
    template: "%s | ផ្សារខ្មែរ (Phsar Khmer)",
  },
  description:
    "ផ្សារខ្មែរ (Phsar Khmer) — តំណាងចែកចាយផលិតផល ជីប ម៉ុង ផ្លូវការជាង 10 ឆ្នាំ និងជាប្រភពផ្គត់ផ្គង់បន្លែផ្លែឈើស្រស់ៗពីកសិករខ្មែរ។",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/company logo.png", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png" },
      { url: "/company logo.png" },
    ],
    shortcut: "/favicon.ico",
  },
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
        className="min-h-full bg-surface text-ink md:bg-[#f2f4f7]"
        suppressHydrationWarning
      ><AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

