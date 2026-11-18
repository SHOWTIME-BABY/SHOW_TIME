"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Role = "artist" | "venue";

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
  // Where the visitor came from (showtime.baby/artistes?ref=insta), stored with the signup.
  const sourceInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (sourceInput.current) {
      sourceInput.current.value = new URLSearchParams(window.location.search).get("ref")?.slice(0, 60) ?? "";
    }
  });
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, { status: "idle" });
  const f = dict.form;
  const l = dict.lamp;
  const done = state.status === "success" || state.status === "already";

  return (
    <section id="waitlist" aria-labelledby="waitlist-heading" className="on-ink scroll-mt-4 bg-brand-ink px-4 py-20 text-brand-paper md:px-6 md:py-[120px]">
      <div className="mx-auto flex max-w-[1392px] flex-col gap-12 md:flex-row md:items-center md:gap-10">
        <div data-reveal className="flex flex-col gap-8 md:w-[480px] md:shrink-0">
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
          <p className="text-[18px] leading-[1.5] md:text-[20px]">{paragraph}</p>

          {done ? (
            <p role="status" className="bg-brand-paper p-5 text-[18px] leading-[1.45] font-semibold text-brand-ink">
              {state.status === "already" ? f.already : f.success}
            </p>
          ) : (
            <form action={action} className="flex flex-col gap-3" noValidate={false}>
              <fieldset className="flex flex-col gap-2">
                <legend className="sr-only">{f.sideLabel}</legend>
                <div className="flex bg-[color-mix(in_srgb,var(--st-color-brand-paper)_14%,var(--st-color-brand-ink))] p-1">
                  {(["artist", "venue"] as const).map((value) => (
                    <label
                      key={value}
                      className={`flex h-12 flex-1 cursor-pointer items-center justify-center text-[17px] font-bold transition-colors duration-200 has-focus-visible:outline-3 has-focus-visible:outline-brand-paper ${role === value ? "bg-brand-paper text-brand-ink" : "text-brand-paper hover:bg-white/5"}`}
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

              <label className="flex flex-col gap-1">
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
              <label className="flex flex-col gap-1">
                <span className="sr-only">{role === "venue" ? f.venueNameLabel : f.genreLabel}</span>
                <input
                  type="text"
                  name="detail"
                  maxLength={120}
                  placeholder={role === "venue" ? f.venueNameLabel : f.genreLabel}
                  className="h-14 bg-[color-mix(in_srgb,var(--st-color-brand-paper)_14%,var(--st-color-brand-ink))] px-4 text-[17px] text-brand-paper placeholder:text-brand-paper focus:outline-3 focus:outline-offset-2 focus:outline-brand-paper"
                />
              </label>
              {/* Honeypot for bots: hidden from people and screen readers. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              <input type="hidden" name="lang" value={lang} />
              <input ref={sourceInput} type="hidden" name="source" defaultValue="" />

              <button
                type="submit"
                disabled={pending}
                className="flex h-14 items-center justify-center gap-2 bg-brand-paper-soft text-[18px] font-bold text-brand-ink transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70"
              >
                {pending ? f.submitting : role === "venue" ? f.submitVenue : f.submit}
                <span aria-hidden>→</span>
              </button>

              {state.status === "error-email" || state.status === "error-server" ? (
                <p role="alert" className="bg-brand-paper px-4 py-3 text-[16px] font-semibold text-brand-ink">
                  {state.status === "error-email" ? f.errorEmail : f.errorServer}
                </p>
              ) : null}

              <p id="waitlist-note" className="text-[16px] leading-[1.5]">
                {familiar ? f.noteShort : f.note}{" "}
                <a href={privacyHref} className="underline underline-offset-4">{familiar ? f.privacyLinkTu : f.privacyLink}</a>
              </p>
            </form>
          )}
        </div>

        <div data-reveal className="mx-auto flex w-full max-w-[742px] flex-1 flex-col">
          <div className="flex justify-between">
            <LampTag side="left" lit={role === "venue"} title={l.venueTitle} sub={l.venueSub} />
            <LampTag side="right" lit={role === "artist"} title={l.artistTitle} sub={l.artistSub} />
          </div>
          <div className="relative -mt-2 aspect-[881/900] w-full">
            <Image src="/brand/spotlights.png" alt={l.printAlt} fill sizes="(min-width: 768px) 742px, 100vw" className="object-contain" />
          </div>
          <p className="mt-2 text-center text-[16px]">{l.caption}</p>
        </div>
      </div>
    </section>
  );
}

function LampTag({ side, lit, title, sub }: { side: "left" | "right"; lit: boolean; title: string; sub: string }) {
  return (
    <div
      className={`flex flex-col gap-1 transition-opacity duration-300 ${side === "left" ? "items-start" : "items-end"} ${lit ? "opacity-100" : "opacity-50"}`}
    >
      <span className="text-[22px] leading-none font-bold md:text-[28px]">{title}</span>
      <span className="text-[14px] md:text-[16px]">{sub}</span>
    </div>
  );
}
