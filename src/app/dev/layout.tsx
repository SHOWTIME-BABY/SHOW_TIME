import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "../globals.css";

// Root layout for developer-only pages (the component gallery). Separate from the
// pink website layout in app/[lang]: these pages use the app's dark theme (ADR 0002).
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  title: "Showtime · Components",
  robots: { index: false, follow: false },
};

export default function DevLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${instrumentSans.variable}`}>
      <body className="min-h-dvh bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
