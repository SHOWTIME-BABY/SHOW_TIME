"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import en from "@/i18n/dictionaries/en.json";
import { INK } from "@/components/site/cutout/engine";
import { Film, Scene as FilmScene, clockAt, stepOf } from "@/components/site/proof-film";
import { proofFor } from "@/components/site/proof-screens";
import { SpotlightPieces, type SpotlightKind } from "@/components/site/spotlight";

// Round 10 (15 Dec 2026): "From a free Thursday to showtime" as one continuous scene that stays
// on screen while you scroll; the scroll drives one clock. Built from Mía's storyboard
// (Downloads/Storyboard.pdf, 15 Dec) and her notes on it: a bubble rises through the soda (dark
// inside it, pink once out), floats up and grows, pushing the poster, table and glass off screen,
// and becomes the stage light; she arrives; the light leaves, shrinking, never touching her, the
// gear going dark as it does; the light crosses the screen twice up high, smallest in the middle,
// as if looking for someone; she walks up behind the artist with the triangle, another artist
// drops in behind her (both pink like her), the three glide to the centre; a bar of light drops
// onto her and the others walk off; bars slam in over her band, the gaps close, and the block
// steps down to become the stage, on a beat; it lifts them, a vintage
// mic comes down on its cable, the crowd arrives, 21:00. Text is plain, not grained.
// Two layouts: in a frame beside the words and app pieces, and full screen with the words over it.
// The scene itself now lives in src/components/site/proof-film.tsx (on the home page from 1024 px).

const KINDS: SpotlightKind[] = ["post", "stage", "applicants", "gig"];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const Scene = ({ g }: { g: number }) => <FilmScene g={g} lang="en" />;
const homeCopy = proofFor("home", en, "en");

function useProgress(ref: RefObject<HTMLDivElement | null>, page: boolean) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = page
      ? () => {
          const r = el.getBoundingClientRect();
          setP(clamp01(-r.top / Math.max(1, r.height - window.innerHeight)));
        }
      : () => setP(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight));
    const target: HTMLElement | Window = page ? window : el;
    target.addEventListener("scroll", on, { passive: true });
    on();
    return () => target.removeEventListener("scroll", on);
  }, [ref, page]);
  return p;
}

function Words({ step, small = false }: { step: number; small?: boolean }) {
  const words = en.proof.home.steps[step];
  return (
    <>
      <span className="text-[13px] font-semibold tracking-wide uppercase">From a free Thursday to showtime · {step + 1} of 4</span>
      <h3 key={`t${step}`} className={`animate-in fade-in font-bold tracking-[-0.02em] duration-300 ${small ? "text-[26px] leading-[1.05]" : "text-[34px] leading-[1.05]"}`}>{words.title}</h3>
      <p key={`p${step}`} className={`animate-in fade-in duration-300 ${small ? "text-[15px] leading-[1.45]" : "text-[17px] leading-[1.5]"}`}>{words.text}</p>
    </>
  );
}

// In a frame, beside the step's words and app pieces (scroll inside the box).
export function PinnedSteps() {
  const box = useRef<HTMLDivElement>(null);
  const g = clockAt(useProgress(box, false));
  const step = stepOf(g);
  return (
    <div ref={box} className="h-[640px] overflow-y-auto rounded-md border border-border bg-brand-paper" tabIndex={0} aria-label="Scroll inside this box to play the steps">
      <div style={{ height: 640 * 9 }}>
        <div className="sticky top-0 grid h-[640px] grid-cols-[5fr_7fr] items-center gap-8 p-8 text-brand-ink">
          <div className="flex flex-col gap-4">
            <Words step={step} />
            <div key={`k${step}`} className="animate-in fade-in slide-in-from-bottom-4 mt-2 max-w-[360px] origin-top-left scale-[0.8] duration-500">
              <SpotlightPieces kind={KINDS[step]} lang="en" />
            </div>
          </div>
          <div className="relative aspect-video overflow-hidden rounded-[20px]" style={{ background: INK }}>
            <Scene g={g} />
          </div>
        </div>
      </div>
    </div>
  );
}

// `pieces` (round 11, option 3) is the film now on the page: src/components/site/proof-film.tsx.

function FullFrame({ g, children }: { g: number; children?: ReactNode }) {
  const step = stepOf(g);
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: INK }}>
      <Scene g={g} />
      <div className="absolute top-6 right-6 flex max-w-[340px] flex-col gap-2 rounded-[14px] bg-brand-ink/90 p-5 text-brand-paper">
        <Words step={step} small />
      </div>
      {children}
    </div>
  );
}

// Scroll progress → the intro, then the scene (option 3 only).
function Frame({ p, pieces }: { p: number; pieces: boolean }) {
  return pieces ? <Film copy={homeCopy} p={p} /> : <FullFrame g={clockAt(p)} />;
}

// Full screen, inside the review page: a screen-sized box to scroll in.
export function FullScreenPreview({ pieces = false }: { pieces?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const p = useProgress(box, false);
  return (
    <div ref={box} className="h-[min(80vh,720px)] overflow-y-auto rounded-md border border-border" tabIndex={0} aria-label="Scroll inside this box to play the steps full screen">
      <div style={{ height: pieces ? "1000%" : "900%" }}>
        <div className="sticky top-0 h-[min(80vh,720px)]">
          <Frame p={p} pieces={pieces} />
        </div>
      </div>
    </div>
  );
}

// Full screen for real: the page scrolls, the scene holds the whole window.
export function FullScreenPage({ pieces = false }: { pieces?: boolean }) {
  const section = useRef<HTMLDivElement>(null);
  const p = useProgress(section, true);
  return (
    <div className="bg-brand-paper">
      <div className="flex h-[60vh] items-end p-8 text-brand-ink"><p className="text-[20px]">Scroll down: the section below holds the screen while its scene plays.</p></div>
      <div ref={section} style={{ height: pieces ? "1000vh" : "900vh" }}>
        <div className="sticky top-0 h-[100svh]">
          <Frame p={p} pieces={pieces} />
        </div>
      </div>
      <div className="h-[60vh]" />
    </div>
  );
}
