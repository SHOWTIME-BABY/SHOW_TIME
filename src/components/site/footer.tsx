import Image from "next/image";
import Link from "next/link";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

// The page closes on the brand lockup: "show / time" above the two lamps.
// tone "paper" = ink on pink (the print); tone "ink" = pink on ink (reversed).
export function Footer({ dict, lang, tone = "paper" }: { dict: Dictionary; lang: Locale; tone?: "paper" | "ink" }) {
  const onInk = tone === "ink";
  return (
    <footer className={`flex flex-col gap-14 px-4 pt-12 pb-8 md:px-6 md:pt-16 ${onInk ? "on-ink bg-brand-ink text-brand-paper" : "bg-brand-paper text-brand-ink"}`}>
      <div className="flex flex-col items-center" role="img" aria-label={dict.footer.lockupAlt}>
        <div aria-hidden className="relative z-10 flex flex-col items-start text-[72px] leading-[0.81] font-bold md:text-[132px]">
          <span className="tracking-[-0.03em]">show</span>
          <span className="pl-[0.06em] tracking-[-0.01em]">time</span>
        </div>
        <Image
          src="/brand/spotlights.png"
          alt=""
          width={600}
          height={613}
          className="-mt-[52px] w-[326px] md:-mt-[96px] md:w-[600px]"
        />
      </div>

      <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 text-[15px] font-semibold md:flex md:gap-20 md:text-[16px]">
          <div className="flex flex-col gap-2">
            <Link href={href("artists", lang)} className="hover:underline">{dict.nav.artists}</Link>
            <Link href={href("venues", lang)} className="hover:underline">{dict.nav.venues}</Link>
            <a href="#questions" className="hover:underline">{dict.nav.questions}</a>
          </div>
          <div className="flex flex-col gap-2">
            <a href="https://www.instagram.com/itsshowtime.baby/" target="_blank" rel="noopener noreferrer" className="hover:underline">{dict.footer.instagram}</a>
            <Link href={href("privacy", lang)} className="hover:underline">{dict.footer.privacy}</Link>
            <Link href={href("legal", lang)} className="hover:underline">{dict.footer.legal}</Link>
          </div>
        </nav>
        <div className="flex flex-col gap-2 text-[15px] md:items-end md:text-[16px]">
          <a href="mailto:hello@showtime.baby" target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">hello@showtime.baby</a>
          <span>{dict.footer.madeIn}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 text-[15px]">
        <span>
          © 2026 Showtime · {dict.footer.credit}{" "}
          <a href="https://safeandsoundl.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Safe and Sound</a>, Pexels
        </span>
        <a href="#waitlist" className={`hidden h-10 items-center px-5 font-bold md:flex ${onInk ? "bg-brand-paper text-brand-ink" : "bg-brand-ink text-brand-paper"}`}>
          {dict.footer.cta}
        </a>
      </div>
    </footer>
  );
}
