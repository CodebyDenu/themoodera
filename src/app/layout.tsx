import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import { ConsentBanner } from "@/components/ConsentBanner";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import { SnowfallOverlay } from "@/components/SnowfallOverlay";
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL("https://themoodera.com"),
  title: {
    default: "The Mood Era | Clothes for Every Version of You",
    template: "%s",
  },
  description:
    "Discover The Mood Era, an independent fashion and lifestyle brand celebrating every version of you. Explore playful designs, cozy essentials and expressive collections.",
  keywords: [
    "The Mood Era",
    "unisex Christmas sweatshirt",
    "holiday crewneck",
    "embroidered cord sweatshirt",
    "garment-dyed crewneck",
    "festive graphic tee",
    "couple Christmas gifts",
    "Wear Your Era",
  ],
  alternates: {
    canonical: "/",
  },
  other: {
    "facebook-domain-verification": "yl76gi8zv1vm1f3zqfcjksbbhtrxnf",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "The Mood Era",
    title: "The Mood Era | Clothes for Every Version of You",
    description:
      "Discover The Mood Era, an independent fashion and lifestyle brand celebrating every version of you.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "The Mood Era — Holiday Collection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Mood Era | Clothes for Every Version of You",
    description:
      "Discover The Mood Era, an independent fashion and lifestyle brand celebrating every version of you.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full flex flex-col bg-paper-ivory text-ink-black font-sans"
        suppressHydrationWarning
      >
        <CartProvider>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify([
                buildOrganizationJsonLd(),
                buildWebsiteJsonLd(),
              ]),
            }}
          />
          <SnowfallOverlay />
          {children}
          <CartDrawer />
          <ConsentBanner />
          <AnalyticsScripts />
        </CartProvider>
      </body>
    </html>
  );
}
