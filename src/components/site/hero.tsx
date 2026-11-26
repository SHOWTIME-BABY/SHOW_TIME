import Link from "next/link";
import { href, type Locale, type PageName } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LanguageSwitch } from "./language-switch";
import { HeroLights } from "./hero-lights";
import { HeroLightsMobile } from "./hero-lights-mobile";

// Runs before the hero is painted and decides whether the arrival plays:
// no reduced motion, first visit in this tab; on desktop and on phones (the phone
// lights). Adding ?intro to the URL replays it (handy for previewing). Keep the key
// in sync with INTRO_SEEN_KEY.
const introScript =
  `try{var K="st-intro-seen";if(location.search.indexOf("intro")>-1)sessionStorage.removeItem(K);if(!sessionStorage.getItem(K)&&matchMedia("(prefers-reduced-motion: no-preference)").matches){if(matchMedia("(min-width: 768px)").matches)document.documentElement.classList.add("intro-pending");else document.documentElement.classList.add("intro-pending-m")}}catch(e){}`;

// Phones, every page: the name stacked like the logo, with the lights above it.
const stackedType = "max-md:text-center max-md:text-[calc((100vw-32px)*0.42)] max-md:leading-[0.8]";

// The name's type, shared by the real heading and the copy the dark stage shows.
const nameType =
  "text-[calc((100vw-32px)*0.232)] leading-[0.8] font-bold tracking-[-0.045em] whitespace-nowrap md:text-center md:text-[calc((100vw-48px)*0.2235)]";

type HeroProps = {
  dict: Dictionary;
  lang: Locale;
  page: PageName;
  sentence: string;
  cta: string;
  city: string;
};

// "Name across the middle": the name spans the width, everything else sits in the corners.
export function Hero({ dict, lang, page, sentence, cta, city }: HeroProps) {
  // Phones: the name stacked like the logo, with the lights above it, on every page
  // (decided 26 Nov 2026: the artists page had a photo there).
  const stackedName = (
    <>
      <span className="max-md:block">show</span>
      <span className="max-md:block">time</span>
    </>
  );
  return (
    <header className="hero relative flex overflow-x-clip min-h-dvh flex-col bg-brand-paper px-4 pt-4 pb-6 text-brand-ink md:h-dvh md:min-h-[720px] md:justify-between md:px-6 md:py-6">
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <div className="hero-ui flex items-start justify-between gap-6">
        <div className="hidden w-[600px] flex-col gap-5 md:flex">
          <p className="text-[30px] leading-[1.15] font-semibold tracking-[-0.01em] text-balance">{sentence}</p>
          <PrimaryLink href="#waitlist">{cta}</PrimaryLink>
        </div>
        <nav aria-label="Showtime" className="flex w-full items-center justify-between gap-6 md:w-auto md:justify-end md:gap-8 md:pt-1">
          <NavLink href={href("artists", lang)} current={page === "artists"}>{dict.nav.artists}</NavLink>
          <NavLink href={href("venues", lang)} current={page === "venues"}>{dict.nav.venues}</NavLink>
          <NavLink href="#questions">{dict.nav.questions}</NavLink>
          <LanguageSwitch lang={lang} page={page} label={dict.nav.switchLabel} short={dict.nav.switchShort} />
        </nav>
      </div>

      <div className={`hero-name-wrap relative md:mt-0 max-md:my-auto max-md:pt-[calc((100vw-32px)/358*110)]`}>
        <h1 className={`hero-name ${nameType} ${stackedType} hero-name-stacked`}>
          {page === "home" ? stackedName : <Link href={href("home", lang)}>{stackedName}</Link>}
        </h1>
        <HeroLights name="showtime" nameClassName={nameType} skipLabel={dict.intro.skip} />
        <HeroLightsMobile stageName={<span className={`${nameType} ${stackedType}`}>{stackedName}</span>} skipLabel={dict.intro.skip} />
      </div>

      <div className="mt-6 flex flex-col gap-5 md:hidden">
        <p className="text-[23px] leading-[1.2] font-semibold">{sentence}</p>
        <PrimaryLink href="#waitlist" full>{cta}</PrimaryLink>
      </div>

      <div className="hero-ui hidden items-end justify-between md:flex">
        <span className="text-[16px] font-semibold">{city}</span>
        <div className="flex gap-8 text-[16px] font-semibold">
          <a href="https://www.instagram.com/itsshowtime.baby/" target="_blank" rel="noopener noreferrer" className="hover:underline">{dict.footer.instagram}</a>
          <a href="mailto:hello@showtime.baby" target="_blank" rel="noopener noreferrer" className="hover:underline">hello@showtime.baby</a>
        </div>
      </div>
    </header>
  );
}

function NavLink({ href, current, children }: { href: string; current?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="text-[15px] font-semibold underline-offset-4 hover:underline aria-[current=page]:underline md:text-[16px]"
    >
      {children}
    </Link>
  );
}

export function PrimaryLink({ href, children, full, tone = "ink" }: { href: string; children: React.ReactNode; full?: boolean; tone?: "ink" | "paper" | "soft" }) {
  const colours =
    tone === "ink"
      ? "bg-brand-ink text-brand-paper"
      : tone === "paper"
        ? "bg-brand-paper text-brand-ink"
        : "bg-brand-paper-soft text-brand-ink";
  return (
    <a
      href={href}
      className={`inline-flex h-14 items-center justify-center px-7 text-[18px] font-bold transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 ${colours} ${full ? "w-full" : "w-fit"}`}
    >
      {children}
    </a>
  );
}
