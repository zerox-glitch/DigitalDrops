import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/sora";
import "./globals.css";
import { ShopProvider, ClickRipple } from "@/components/providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { LoadingScreen } from "@/components/LoadingScreen";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getCategories } from "@/lib/store";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://digitaldrops.store";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Digital Drops — Premium digital products, delivered in a drop",
    template: "%s · Digital Drops",
  },
  description:
    "Thoughtfully made ebooks, templates, presets and toolkits. Buy once, download instantly, keep forever.",
  keywords: ["digital products", "ebooks", "notion templates", "presets", "printables", "design assets"],
  openGraph: {
    title: "Digital Drops — Premium digital products, delivered in a drop",
    description: "Thoughtfully made ebooks, templates, presets and toolkits. Instantly delivered.",
    url: siteUrl,
    siteName: "Digital Drops",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Digital Drops", description: "Premium digital products, delivered in a drop." },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#06182E",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, settings, categories] = await Promise.all([
    getSessionUser().catch(() => null),
    getSettings(),
    getCategories().catch(() => []),
  ]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-white antialiased">
        <ShopProvider>
          <LoadingScreen />
          <ClickRipple />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:text-white"
          >
            Skip to content
          </a>
          <Navbar
            user={user}
            announcement={settings.announcement}
            announcementEnabled={settings.announcementEnabled}
          />
          <main id="main">{children}</main>
          <Footer
            categories={categories}
            supportEmail={settings.supportEmail}
            footerNote={settings.footerNote}
            storeName={settings.storeName}
          />
          <CartDrawer currencySymbol={settings.currencySymbol} />
        </ShopProvider>
      </body>
    </html>
  );
}
