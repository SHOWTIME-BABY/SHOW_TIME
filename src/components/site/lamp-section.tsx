"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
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
const BREAK_MS = 1500; // held this long, the form gives (Mía, 16 Dec: 1.5 s)

// a little pseudo-random, the same each time
function seeded(start: number) {
  let seed = start;
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

// A layer over the section for the pieces, above everything in it.
function debrisLayer(section: HTMLElement) {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.debris = "";
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:20";
  section.appendChild(layer);
  return layer;
}

// One piece of a field: a copy of it, cut to a polygon (points in px from its top left).
function piece(layer: HTMLElement, el: HTMLElement, box: DOMRect, r: DOMRect, poly: [number, number][]) {
  const copy = el.cloneNode(true) as HTMLElement;
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
  copy.style.cssText = `position:absolute;margin:0;left:${r.left - box.left}px;top:${r.top - box.top}px;width:${r.width}px;height:${r.height}px;clip-path:polygon(${poly.map(([x, y]) => `${x}px ${y}px`).join(",")});will-change:transform`;
  layer.appendChild(copy);
  return copy;
}

// points round a field's edge, in order, starting at a corner
function rim(w: number, h: number, n: number, rnd: () => number): [number, number][] {
  const per = 2 * (w + h);
  const at = (d: number): [number, number] => (d < w ? [d, 0] : d < w + h ? [w, d - w] : d < 2 * w + h ? [w - (d - w - h), h] : [0, h - (d - 2 * w - h)]);
  const out: [number, number][] = [];
  for (let k = 0; k < n; k++) out.push(at(((k + 0.2 + rnd() * 0.6) / n) * per));
  // the corners belong to the pieces next to them
  for (const c of [0, w, w + h, 2 * w + h]) out.push(at(c));
  return out.sort((a, b) => {
    const t = (p: [number, number]) => (p[1] === 0 ? p[0] : p[0] === w ? w + p[1] : p[1] === h ? w + h + (w - p[0]) : 2 * w + h + (h - p[1]));
    return t(a) - t(b);
  });
}

// Crystal under too strong a frequency: the vibration climbs (while held), then at once a web of
// cracks flashes across each field and it explodes, the amp's sound blowing the shards off to
// the right of the screen.
function shatter(section: HTMLElement, parts: HTMLElement[]) {
  const box = section.getBoundingClientRect();
  const layer = debrisLayer(section);
  const rnd = seeded(7);
  const CRACK = 70; // ms for the cracks to run across: they flash as it bursts
  // where the sound comes from: the amp, on the left (on phones it's hidden: a point off the
  // left of the form, so the pieces still blow the same way)
  const amp = section.querySelector("[data-amp]")?.getBoundingClientRect();
  const src: [number, number] = amp && amp.width > 0 ? [amp.left + amp.width / 2, amp.top + amp.height * 0.55] : [box.left - 200, box.top + box.height / 2];
  // the wave crosses the section at this speed (px per ms): the nearest pieces go first
  const WAVE = 2.2;
  parts.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const w = r.width, h = r.height;
    const c: [number, number] = [w * (0.3 + rnd() * 0.4), h * (0.3 + rnd() * 0.4)];
    const edge = rim(w, h, 9, rnd);
    // a second ring between the centre and the edge: inner shards small, outer ones bigger
    const mid = edge.map(([x, y]): [number, number] => [c[0] + (x - c[0]) * (0.38 + rnd() * 0.2), c[1] + (y - c[1]) * (0.38 + rnd() * 0.2)]);
    // the cracks: from the centre out along each line, drawn fast
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", String(w));
    svg.setAttribute("height", String(h));
    svg.style.cssText = `position:absolute;left:${r.left - box.left}px;top:${r.top - box.top}px;overflow:visible`;
    edge.forEach((e, k) => {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("d", `M${c[0]},${c[1]} L${mid[k][0]},${mid[k][1]} L${e[0]},${e[1]}`);
      line.setAttribute("fill", "none");
      line.setAttribute("stroke", "#fbeaf2");
      line.setAttribute("stroke-width", "1.4");
      line.setAttribute("pathLength", "1");
      line.style.strokeDasharray = "1";
      svg.appendChild(line);
      line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: CRACK, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "forwards" });
    });
    // the ring between the inner and outer shards
    const ring = document.createElementNS("http://www.w3.org/2000/svg", "path");
    ring.setAttribute("d", `M${mid.map((m) => m.join(",")).join(" L")} Z`);
    ring.setAttribute("fill", "none");
    ring.setAttribute("stroke", "#fbeaf2");
    ring.setAttribute("stroke-width", "1");
    svg.appendChild(ring);
    ring.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: CRACK, fill: "forwards" });
    const shards: { el: HTMLElement; at: [number, number]; inner: boolean }[] = [];
    edge.forEach((e, k) => {
      const e2 = edge[(k + 1) % edge.length], m = mid[k], m2 = mid[(k + 1) % mid.length];
      shards.push({ el: piece(layer, el, box, r, [c, m, m2]), at: [(c[0] + m[0] + m2[0]) / 3, (c[1] + m[1] + m2[1]) / 3], inner: true });
      shards.push({ el: piece(layer, el, box, r, [m, e, e2, m2]), at: [(m[0] + e[0] + e2[0] + m2[0]) / 4, (m[1] + e[1] + e2[1] + m2[1]) / 4], inner: false });
    });
    layer.appendChild(svg);
    el.style.visibility = "hidden";
    shards.forEach(({ el: shard, at, inner }) => {
      // blown away from the amp (Mía, 16 Dec): mostly to the right, a little spread from the
      // crack's centre, off the edge of the screen; the section clips them as they go
      const x = r.left + at[0], y = r.top + at[1];
      const sx = x - src[0], sy = y - src[1], sl = Math.hypot(sx, sy) || 1;
      const ox = at[0] - c[0], oy = at[1] - c[1], ol = Math.hypot(ox, oy) || 1;
      const ux = (sx / sl) * 0.85 + (ox / ol) * 0.15, uy = (oy / ol) * 0.2;
      const out = box.right - x + 200 + rnd() * 400; // far enough to leave the screen
      const k = out / Math.max(0.35, ux);
      // up and away, as if flying off (Mía, 16 Dec: not just falling off the right)
      const bx = ux * k, by = uy * k * 0.3 - k * (0.35 + rnd() * 0.3);
      const spin = (rnd() - 0.5) * (inner ? 540 : 260);
      const fall = 0; // no gravity: the sound carries them up and off
      const wait = Math.max(0, (x - src[0]) / WAVE - 120);
      // it breaks and goes at once (Mía, 16 Dec): an explosive first jump to the right, then
      // the sound keeps pushing it until it leaves the screen
      // each splinter spins round its own middle: round the field's, big spins swung some back
      // onto the screen, where they stopped (Mía, 16 Dec)
      shard.style.transformOrigin = `${at[0]}px ${at[1]}px`;
      shard.animate(
        [
          { transform: "none", filter: "brightness(1.35)", opacity: 1, easing: "cubic-bezier(0.1, 0.8, 0.3, 1)" },
          { transform: `translate(${bx * 0.3}px, ${by * 0.3}px) rotate(${spin * 0.3}deg)`, filter: "brightness(1)", opacity: 1, offset: 0.22, easing: "cubic-bezier(0.35, 0.3, 0.75, 0.9)" },
          { opacity: 1, offset: 0.9 },
          { transform: `translate(${bx}px, ${by + fall}px) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: 900 + (inner ? 0 : 150) + rnd() * 250, delay: wait * 0.1 + i * 15, fill: "forwards" },
      );
    });
    svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: CRACK, fill: "forwards" });
  });
  window.setTimeout(() => layer.remove(), 2400);
}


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
  // `?demo` on the local site: the form as after a signup, to try "Play it again" without
  // signing up each time (review rounds). Never on the live site.
  const demo = useSyncExternalStore(
    () => () => {},
    () => process.env.NODE_ENV === "development" && new URLSearchParams(window.location.search).has("demo"),
    () => false,
  );
  const done = state.status === "success" || state.status === "already" || demo;

  // The amp under the lamps answers the form (review round 2026-12-15-9): it plays on a signup,
  // false-starts on an empty or wrong email, and "Play it again" plays it on demand (hold to
  // keep it going; held 1.5 s, the form shatters).
  const amp = useRef<AmpHandle>(null);
  const form = useRef<HTMLFormElement>(null);
  const section = useRef<HTMLElement>(null);
  const holding = useRef<{ beat: number; drop: number; shakes: Animation[]; beats: number } | null>(null);
  const [fallen, setFallen] = useState(false);
  useEffect(() => {
    // the amp plays on the click itself (onSubmit below), not once the server answers (Mía, 16 Dec)
    if (state.status === "error-email") amp.current?.stall();
  }, [done, state]);
  // Held 1.5 s, the form gives: it bursts like crystal and the sound from the amp blows the
  // pieces off to the right (review round 2026-12-16-8, A; falling took it off the screen).
  const dropForm = () => {
    if (!form.current || !section.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parts = [...form.current.querySelectorAll<HTMLElement>("[data-fall]")];
    shatter(section.current, parts);
    setFallen(true);
  };
  const press = () => {
    amp.current?.pulse();
    if (holding.current) return;
    // while held, the fields resonate, faster and harder, until they give (Mía, 16 Dec: like
    // crystal under too strong a frequency): a vibration whose pitch and size both climb
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parts = fallen || still || !form.current ? [] : [...form.current.querySelectorAll<HTMLElement>("[data-fall]")];
    const shakes = parts.map((el, i) =>
      el.animate(
        Array.from({ length: 81 }, (_, k) => {
          const a = (k / 80) ** 2.2 * 3.5;
          return { transform: k === 80 ? "none" : `translate(${(((k + i) % 2) * 2 - 1) * a}px, ${((k % 3) - 1) * a * 0.4}px)` };
        }),
        { duration: BREAK_MS, easing: "linear" },
      ),
    );
    // the discs come faster and faster, each gap shorter than the last (Mía, 16 Dec: the
    // frequency rises exponentially while held, the frequency that breaks the form)
    const next = (gap: number) => {
      if (!holding.current) return;
      holding.current.beat = window.setTimeout(() => {
        amp.current?.pulse();
        if (holding.current) holding.current.beats += 1;
        next(Math.max(70, gap * 0.72));
      }, gap);
    };
    holding.current = { beat: 0, drop: window.setTimeout(() => !fallen && dropForm(), BREAK_MS), shakes, beats: 0 };
    next(360);
  };
  const release = () => {
    if (!holding.current) return;
    window.clearTimeout(holding.current.beat);
    window.clearTimeout(holding.current.drop);
    holding.current.shakes.forEach((a) => a.cancel());
    // held past one beat: letting go stops the music; a plain click plays its one shape out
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
            <form ref={form} action={action} onSubmit={() => amp.current?.pulse()} onInvalidCapture={() => amp.current?.stall()} className="flex w-full max-w-[560px] flex-col gap-3" noValidate={false}>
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
                <div className="relative z-10 flex flex-col gap-2">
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
                <p role="status" className="relative z-10 bg-brand-paper p-5 text-[18px] leading-[1.45] font-semibold text-brand-ink">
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
            On phones it stays hidden: anything here only pushed the form down (26 Nov 2026).
            Pinned from the top where centring put it: centred, it slid down as "Saving…" and the
            confirmation made the form taller (Mía, 16 Dec). */}
        <div data-amp className="relative mx-auto hidden aspect-[5/6] w-full max-w-[460px] md:order-1 md:mt-20 md:block md:self-start md:justify-self-center">
          {/* the sound printed in the stage's grain (review round 2026-12-16-2, 5: keep round 1) */}
          <WaitlistAmp ref={amp} grain />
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
