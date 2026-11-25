import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { lang } from "next/root-params";
import { Analytics } from "@vercel/analytics/next";
import { locales } from "@/i18n/config";
import { RevealOnScroll } from "@/components/site/reveal";
import "../globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://showtime.baby"),
};

export const viewport: Viewport = {
  themeColor: "#e682b8",
};

export async function generateStaticParams() {
  return locales.map((value) => ({ lang: value }));
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    // suppressHydrationWarning: the hero's inline script may add data-intro-seen
    // to <html> before React loads (repeat visit = no intro).
    <html lang={await lang()} className={instrumentSans.variable} suppressHydrationWarning>
      <body className="min-h-dvh bg-brand-paper text-brand-ink antialiased">
        <RevealOnScroll />
        {children}
        {/* Cookieless visit counts (no banner needed). */}
        <Analytics />
      </body>
    </html>
  );
}
