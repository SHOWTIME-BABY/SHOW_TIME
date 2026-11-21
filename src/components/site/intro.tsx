"use client";

import { useEffect, useRef, useState } from "react";

// Arrival animation (desktop only, once per visit, never with reduced motion).
// 1. Black stage, the two lamps hang pointing down.
// 2. They swing to cross, like the logo.
// 3. They flicker on.
// 4. The stage turns pink as the light comes up.
// 5. "show / time" rises in, then the whole thing fades into the page.
// The timing lives in globals.css (.intro …). Whether it shows at all is
// decided before paint by the inline script in hero.tsx and by CSS media
// queries, so the page never flashes.
export const INTRO_SEEN_KEY = "st-intro-seen";

export function Intro({ skipLabel }: { skipLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || getComputedStyle(el).display === "none") {
      setDone(true);
      return;
    }
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {}
    const root = document.documentElement;
    root.classList.add("intro-playing");

    const finish = () => {
      root.classList.remove("intro-playing");
      setDone(true);
    };
    const onEnd = (e: AnimationEvent) => {
      if (e.target === el && e.animationName === "intro-out") finish();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") el.classList.add("is-skipping");
    };
    el.addEventListener("animationend", onEnd);
    window.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("animationend", onEnd);
      window.removeEventListener("keydown", onKey);
      root.classList.remove("intro-playing");
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={ref}
      className="intro"
      onClick={() => ref.current?.classList.add("is-skipping")}
    >
      <div className="intro-lockup" aria-hidden>
        <div className="intro-words">
          <span className="intro-line">
            <span className="intro-word tracking-[-0.03em]">show</span>
          </span>
          <span className="intro-line">
            <span className="intro-word intro-word-2 pl-[0.06em] tracking-[-0.01em]">time</span>
          </span>
        </div>
        <Spotlights />
      </div>
      <button
        type="button"
        className="intro-skip"
        onClick={(e) => {
          e.stopPropagation();
          ref.current?.classList.add("is-skipping");
        }}
      >
        {skipLabel}
      </button>
    </div>
  );
}

// The spotlights print, as layers rendered by
// design-system/brand/poster-showtime/make_intro_layers.py: the lit box, each
// can (lens off and lit) and each yoke, all through the same print grain, so
// the last frame is exactly the logo. Every layer shares the print's canvas,
// so they stack with plain absolute positioning.
function Spotlights() {
  const src = (name: string) => `/brand/intro/${name}.png`;
  return (
    <div className="intro-lamps">
      {/* eslint-disable-next-line @next/next/no-img-element -- small decorative layers, animated with CSS */}
      <img className="intro-layer intro-light" src={src("stage")} alt="" />
      {(["left", "right"] as const).map((side) => (
        <div key={side} className={`intro-layer intro-lamp intro-lamp-${side}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="intro-layer" src={src(`can-${side}-off`)} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="intro-layer intro-lens" src={src(`can-${side}-on`)} alt="" />
        </div>
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="intro-layer" src={src("yoke-left")} alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="intro-layer" src={src("yoke-right")} alt="" />
    </div>
  );
}
