"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { WaitlistAmp, type AmpHandle } from "./cutout/waitlist-amp";

type Role = "artist" | "venue";

const FIELD =
  "h-14 w-full bg-[color-mix(in_srgb,var(--st-color-brand-paper)_14%,var(--st-color-brand-ink))] px-4 text-[17px] text-brand-paper placeholder:text-brand-paper focus:outline-3 focus:outline-offset-2 focus:outline-brand-paper";
const SELECT = `${FIELD} cursor-pointer appearance-none pr-10`;

// Country list for the waitlist; "XX" = somewhere else.
const COUNTRIES = ["FR", "BE", "CH", "LU", "CA", "ES", "DE", "IT", "GB", "XX"] as const;
// Suggestions only: any city can be typed. Picking or typing one of these
// sets the country for them (they can still change it).
const CITIES: Record<string, (typeof COUNTRIES)[number]> = {
  Paris: "FR", Marseille: "FR", Lyon: "FR", Toulouse: "FR", Nice: "FR", Nantes: "FR", Montpellier: "FR",
  Strasbourg: "FR", Bordeaux: "FR", Lille: "FR", Rennes: "FR", Reims: "FR", "Saint-Étienne": "FR", "Le Havre": "FR",
  Toulon: "FR", Grenoble: "FR", Dijon: "FR", Angers: "FR", Nîmes: "FR", "Clermont-Ferrand": "FR", Rouen: "FR",
  Tours: "FR", Brest: "FR", Metz: "FR", Caen: "FR", Nancy: "FR", Orléans: "FR", Limoges: "FR", Poitiers: "FR",
  Perpignan: "FR", Bruxelles: "BE", Liège: "BE", Gand: "BE", Anvers: "BE", Namur: "BE", Charleroi: "BE",
  Genève: "CH", Lausanne: "CH", Zurich: "CH", Bâle: "CH", Berne: "CH", Fribourg: "CH", Luxembourg: "LU",
  Montréal: "CA", Québec: "CA", Toronto: "CA", Madrid: "ES", Barcelone: "ES", Berlin: "DE", Hambourg: "DE",
  Munich: "DE", Cologne: "DE", Rome: "IT", Milan: "IT", Turin: "IT", Londres: "GB", Manchester: "GB",
  Bristol: "GB", Glasgow: "GB",
};
// Other spellings people type (English, local), matched but not suggested.
const CITY_ALIASES: Record<string, (typeof COUNTRIES)[number]> = {
  brussels: "BE", brussel: "BE", gent: "BE", ghent: "BE", antwerpen: "BE", antwerp: "BE", geneva: "CH",
  basel: "CH", bern: "CH", barcelona: "ES", hamburg: "DE", munchen: "DE", koln: "DE", roma: "IT",
  milano: "IT", torino: "IT", london: "GB",
};
const SORTED_CITIES = Object.keys(CITIES).sort((a, b) => a.localeCompare(b, "fr"));
const normalize = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
const COUNTRY_BY_CITY = new Map<string, (typeof COUNTRIES)[number]>([
  ...Object.entries(CITIES).map(([c, k]) => [normalize(c), k] as const),
  ...Object.entries(CITY_ALIASES),
]);

type Props = {
  dict: Dictionary;
  lang: Locale;
  defaultRole: Role;
  paragraph: string;
  privacyHref: string;
  // Artists page: French "tu" wording and the short note (docs/website-copy.md).
  familiar?: boolean;
  // Replaces "Two lights. / One stage." (the artists page asks you to get on the list).
  heading?: string;
};

// The page's one live thing: picking a side lights that lamp (the other dims)
// and decides which list the email joins.
export function LampSection({ dict, lang, defaultRole, paragraph, privacyHref, familiar, heading }: Props) {
  const [role, setRole] = useState<Role>(defaultRole);
  // Band or solo: nothing picked until the artist chooses.
  const [actType, setActType] = useState<"band" | "solo" | null>(null);
  const [country, setCountry] = useState<string>("FR");
  // Where the visitor came from (showtime.baby/artistes?ref=insta), stored with the signup.
  const sourceInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (sourceInput.current) {
      sourceInput.current.value = new URLSearchParams(window.location.search).get("ref")?.slice(0, 60) ?? "";
    }
  });
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, { status: "idle" });
  const f = dict.form;
  // Alphabetical in the page's language, "another country" last.
  const sortedCountries = [...COUNTRIES].sort((x, y) =>
    x === "XX" ? 1 : y === "XX" ? -1 : f.countries[x].localeCompare(f.countries[y], lang),
  );
  const l = dict.lamp;
  const done = state.status === "success" || state.status === "already";

  // The amp under the lamps answers the form (review round 2026-12-15-9): it plays on a signup,
  // false-starts on an empty or wrong email, and "Play it again" plays it on demand (hold to
  // keep it going; held 1.25 s, the form shakes loose and falls).
  const amp = useRef<AmpHandle>(null);
  const form = useRef<HTMLFormElement>(null);
  const section = useRef<HTMLElement>(null);
  const holding = useRef<{ beat: number; drop: number; shakes: Animation[]; beats: number } | null>(null);
  const [fallen, setFallen] = useState(false);
  useEffect(() => {
    // the amp plays on the click itself (onSubmit below), not once the server answers (Mía, 16 Dec)
    if (state.status === "error-email") amp.current?.stall();
  }, [done, state]);
  const dropForm = () => {
    const box = section.current?.getBoundingClientRect();
    if (!form.current || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parts = [...form.current.querySelectorAll<HTMLElement>("[data-fall]")];
    parts.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const fall = Math.max(0, box.bottom - 24 - r.bottom - i * 6);
      const tilt = (i % 2 ? 1 : -1) * (3 + (i % 3) * 2);
      el.animate(
        [{ transform: "none" }, { transform: `translateY(${fall}px) rotate(${tilt}deg)` }],
        { duration: 520 + Math.sqrt(fall) * 14, delay: i * 90, easing: "cubic-bezier(0.55, 0, 1, 0.45)", fill: "forwards" },
      );
    });
    setFallen(true);
  };
  const press = () => {
    amp.current?.play();
    if (holding.current) return;
    // while held, the fields rattle harder and harder until they shake loose
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parts = fallen || still || !form.current ? [] : [...form.current.querySelectorAll<HTMLElement>("[data-fall]")];
    const shakes = parts.map((el, i) =>
      el.animate(
        Array.from({ length: 31 }, (_, k) => {
          const a = (k / 30) ** 2 * 4;
          return { transform: k === 30 ? "none" : `translate(${(((k + i) % 2) * 2 - 1) * a}px, ${((k % 3) - 1) * a * 0.5}px)` };
        }),
        { duration: 1250 },
      ),
    );
    holding.current = {
      beat: window.setInterval(() => {
        amp.current?.play();
        if (holding.current) holding.current.beats += 1;
      }, 460),
      drop: window.setTimeout(() => !fallen && dropForm(), 1250),
      shakes,
      beats: 0,
    };
  };
  const release = () => {
    if (!holding.current) return;
    window.clearInterval(holding.current.beat);
    window.clearTimeout(holding.current.drop);
    holding.current.shakes.forEach((a) => a.cancel());
    // held past one beat: letting go stops the music; a plain click plays its whole burst
    if (holding.current.beats > 0) amp.current?.stop();
    holding.current = null;
  };

  return (
    <section ref={section} id="waitlist" aria-labelledby="waitlist-heading" className="on-ink relative scroll-mt-4 overflow-hidden bg-brand-ink px-4 py-20 text-brand-paper md:px-6 md:py-[120px]">
      <div className="mx-auto grid max-w-[1392px] gap-12 md:grid-cols-2 md:items-center md:gap-10">
        <div data-reveal className="relative z-10 flex w-full max-w-[520px] flex-col gap-8 md:order-2 md:justify-self-center">
          <h2 id="waitlist-heading" className="flex flex-col text-[44px] leading-[0.95] font-bold tracking-[-0.03em] md:text-[64px]">
            {heading ? (
              <span>{heading}</span>
            ) : (
              <>
                <span>{l.headingOne}</span>
                <span>{l.headingTwo}</span>
              </>
            )}
          </h2>
          <p className="max-w-[46ch] text-[18px] leading-[1.5] md:text-[20px]">{paragraph}</p>

          {
            <form ref={form} action={action} onSubmit={() => amp.current?.play()} onInvalidCapture={() => amp.current?.stall()} className="flex w-full max-w-[560px] flex-col gap-3" noValidate={false}>
              <fieldset disabled={done} className="contents">
              <fieldset data-fall className="flex flex-col gap-2">
                <legend className="sr-only">{f.sideLabel}</legend>
                <div className="flex bg-[color-mix(in_srgb,var(--st-color-brand-paper)_14%,var(--st-color-brand-ink))] p-1">
                  {(["artist", "venue"] as const).map((value) => (
                    <label
                      key={value}
                      className={`flex min-h-12 flex-1 basis-0 cursor-pointer items-center justify-center px-3 py-2 text-center text-[16px] leading-tight font-bold sm:text-[17px] transition-colors duration-200 has-focus-visible:outline-3 has-focus-visible:outline-brand-paper ${role === value ? "bg-brand-paper text-brand-ink" : "text-brand-paper hover:bg-white/5"}`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={value}
                        checked={role === value}
                        onChange={() => setRole(value)}
                        className="sr-only"
                      />
                      {value === "artist" ? f.artist : f.venue}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label data-fall className="flex flex-col gap-1">
                <span className="sr-only">{f.emailLabel}</span>
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder={role === "venue" ? f.venueEmailPlaceholder : familiar ? f.emailPlaceholderTu : f.emailPlaceholder}
                  aria-invalid={state.status === "error-email" || undefined}
                  aria-describedby="waitlist-note"
                  className="h-14 bg-brand-paper px-4 text-[17px] text-brand-ink placeholder:text-brand-ink/80 focus:outline-3 focus:outline-offset-2 focus:outline-brand-paper"
                />
              </label>
              {/* Optional details: who signs up and where, so later launches can reach them. */}
              <p data-fall className="mt-1 text-[15px]">{familiar && role === "artist" ? f.optionalIntroTu : f.optionalIntro}</p>
              {role === "artist" ? (
                <fieldset data-fall className="flex flex-col gap-2">
                  <legend className="sr-only">{f.actLabel}</legend>
                  <div className="flex gap-2">
                    {(["band", "solo"] as const).map((value) => (
                      <label
                        key={value}
                        className={`flex h-12 flex-1 cursor-pointer items-center justify-center border text-[16px] font-bold transition-colors duration-200 has-focus-visible:outline-3 has-focus-visible:outline-brand-paper ${actType === value ? "border-brand-paper bg-brand-paper text-brand-ink" : "border-brand-paper/40 text-brand-paper hover:bg-white/5"}`}
                      >
                        <input type="radio" name="act_type" value={value} checked={actType === value} onChange={() => setActType(value)} className="sr-only" />
                        {value === "band" ? f.actBand : f.actSolo}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <>
                  <label data-fall className="flex flex-col gap-1">
                    <span className="sr-only">{f.venueNameLabel}</span>
                    <input type="text" name="detail" maxLength={120} placeholder={f.venueNameLabel} className={FIELD} />
                  </label>
                  <div data-fall className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1">
                      <span className="sr-only">{f.venueRoleLabel}</span>
                      <div className="relative">
                        <select name="venue_role" defaultValue="" className={SELECT}>
                        <option value="">{f.venueRoleLabel}</option>
                        <option value="booker">{f.roleBooker}</option>
                        <option value="owner">{f.roleOwner}</option>
                        <option value="technical">{f.roleTechnical}</option>
                        <option value="other">{f.roleOther}</option>
                      </select>
                        <Chevron />
                      </div>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="sr-only">{f.venueKindLabel}</span>
                      <div className="relative">
                        <select name="venue_kind" defaultValue="" className={SELECT}>
                        <option value="">{f.venueKindLabel}</option>
                        <option value="bar">{f.kindBar}</option>
                        <option value="small">{f.kindSmall}</option>
                        <option value="medium">{f.kindMedium}</option>
                      </select>
                        <Chevron />
                      </div>
                    </label>
                  </div>
                </>
              )}
              <div data-fall className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_180px]">
                <label className="flex flex-col gap-1">
                  <span className="sr-only">{role === "venue" ? f.cityLabelVenue : familiar ? f.cityLabelTu : f.cityLabel}</span>
                  <input
                    type="text"
                    name="city"
                    list="waitlist-cities"
                    onChange={(e) => {
                      const known = COUNTRY_BY_CITY.get(normalize(e.target.value));
                      if (known) setCountry(known);
                    }}
                    maxLength={80}
                    autoComplete="address-level2"
                    placeholder={role === "venue" ? f.cityLabelVenue : familiar ? f.cityLabelTu : f.cityLabel}
                    className={FIELD}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="sr-only">{f.countryLabel}</span>
                  <div className="relative">
                    <select name="country" value={country} onChange={(e) => setCountry(e.target.value)} className={SELECT}>
                    {sortedCountries.map((code) => (
                      <option key={code} value={code}>{f.countries[code]}</option>
                    ))}
                  </select>
                    <Chevron />
                  </div>
                </label>
              </div>
              <datalist id="waitlist-cities">
                {SORTED_CITIES.map((c) => <option key={c} value={c} />)}
              </datalist>
              {/* Honeypot for bots: hidden from people and screen readers. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              <input type="hidden" name="lang" value={lang} />
              <input ref={sourceInput} type="hidden" name="source" defaultValue="" />
              </fieldset>

              {done ? (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onPointerDown={press}
                    onPointerUp={release}
                    onPointerLeave={release}
                    onPointerCancel={release}
                    onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && (e.preventDefault(), press())}
                    onKeyUp={release}
                    onContextMenu={(e) => e.preventDefault()}
                    className="flex h-14 touch-none items-center justify-center gap-2 bg-brand-paper-soft text-[18px] font-bold text-brand-ink transition-transform duration-150 select-none hover:-translate-y-0.5 active:translate-y-0"
                  >
                    {f.playAgain}
                  </button>
                  <p aria-live="polite" className="text-[15px]">{fallen ? f.fallen : familiar ? f.playHintTu : f.playHint}</p>
                </div>
              ) : (
              <button
                type="submit"
                disabled={pending}
                className="flex h-14 items-center justify-center gap-2 bg-brand-paper-soft text-[18px] font-bold text-brand-ink transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
              >
                {role === "venue" ? f.submitVenue : f.submit}
                <span aria-hidden>→</span>
              </button>
              )}
              {/* sending shows below the button, which keeps its words while the amp plays */}
              {pending && <p aria-live="polite" className="text-[15px]">{f.submitting}</p>}
              {/* the confirmation comes below the button too: above it, it pushed the button down
                  under the visitor's finger (Mía, 16 Dec) */}
              {done && (
                <p role="status" className="bg-brand-paper p-5 text-[18px] leading-[1.45] font-semibold text-brand-ink">
                  {state.status === "already" ? f.already : f.success}
                </p>
              )}

              {state.status === "error-email" || state.status === "error-server" ? (
                <p role="alert" className="bg-brand-paper px-4 py-3 text-[16px] font-semibold text-brand-ink">
                  {state.status === "error-email" ? f.errorEmail : f.errorServer}
                </p>
              ) : null}

              <p data-fall id="waitlist-note" className="text-[16px] leading-[1.5]">
                {familiar ? f.noteShort : f.note}{" "}
                <a href={privacyHref} className="underline underline-offset-4">{familiar ? f.privacyLinkTu : f.privacyLink}</a>
              </p>
            </form>
          }
        </div>

        {/* The amp stands beside the form on desktop (Mía, 15 Dec: no lamps, just a big amp).
            On phones it stays hidden: anything here only pushed the form down (26 Nov 2026). */}
        <div className="relative mx-auto hidden aspect-[5/6] w-full max-w-[460px] md:order-1 md:block md:justify-self-center">
          <WaitlistAmp ref={amp} />
        </div>
      </div>
    </section>
  );
}

function Chevron() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-brand-paper">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
