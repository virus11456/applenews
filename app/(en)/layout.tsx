import type { Metadata } from "next";
import "../globals.css";
import { Footer, Header } from "@/components/Chrome";

export const metadata: Metadata = {
  metadataBase: new URL("https://applenews.me"),
  alternates: { canonical: "/en", languages: { "zh-Hant": "/", en: "/en" } },
  openGraph: { siteName: "買點 Buy Timing", locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
  title: { default: "買點 Buy Timing | When to buy Apple products in Taiwan", template: "%s | 買點 Buy Timing" },
  description: "Is now a good time to buy? Daily verdicts for every iPhone, iPad, Mac, Apple Watch and AirPods sold in Taiwan, based on product cycles, next-generation news and Apple Taiwan prices: Buy now, Wait and see, Caution, or Don't buy yet.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=IBM+Plex+Mono:wght@400;500;600&display=swap" />
      </head>
      <body className="lang-en">
        <Header locale="en" />
        <main>{children}</main>
        <Footer locale="en" />
      </body>
    </html>
  );
}
