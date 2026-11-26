import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "../globals.css";

// Root layout for private admin pages (behind the password in src/proxy.ts).
// Uses the app's dark theme, like /dev.
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  title: "Showtime · Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${instrumentSans.variable}`}>
      {/* Inline so the website's pink `body` rule in globals.css can't win over the dark theme. */}
      <body
        className="min-h-dvh antialiased"
        style={{ background: "var(--st-color-bg-page)", color: "var(--st-color-text-default)" }}
      >
        {children}
      </body>
    </html>
  );
}
