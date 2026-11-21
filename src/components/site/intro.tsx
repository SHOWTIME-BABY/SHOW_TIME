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

// The spotlights print (design-system/brand/poster-showtime/spotlights.svg),
// with each lamp's body split from its yoke so it can swing on the pivot.
function Spotlights() {
  return (
    <svg className="intro-lamps" viewBox="0 0 881 900" role="presentation">
      <defs>
        <filter id="intro-grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={4} result="noise" />
          <feColorMatrix in="noise" type="luminanceToAlpha" result="na" />
          <feComposite in="SourceAlpha" in2="na" operator="arithmetic" k1={0} k2={1} k3={0.9} k4={-0.66} result="sum" />
          <feComponentTransfer in="sum" result="th">
            <feFuncA type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feFlood floodColor="#e682b8" />
          <feComposite in2="th" operator="in" />
        </filter>
        <clipPath id="intro-box-clip">
          <rect x="78" y="160" width="730" height="730" />
        </clipPath>
        <linearGradient id="intro-cone-0" gradientUnits="userSpaceOnUse" x1="143.4" y1="490.6" x2="414.7" y2="297.4">
          <stop offset="0" stopColor="#e682b8" stopOpacity="0.12" />
          <stop offset="0.7" stopColor="#e682b8" stopOpacity="0.3" />
          <stop offset="1" stopColor="#e682b8" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="intro-cone-1" gradientUnits="userSpaceOnUse" x1="742.6" y1="490.6" x2="471.3" y2="297.4">
          <stop offset="0" stopColor="#e682b8" stopOpacity="0.12" />
          <stop offset="0.7" stopColor="#e682b8" stopOpacity="0.3" />
          <stop offset="1" stopColor="#e682b8" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      <rect x="78" y="160" width="730" height="730" fill="#2b2929" />

      <g className="intro-light" clipPath="url(#intro-box-clip)">
        <g filter="url(#intro-grain)">
          <path d="M204.0,162.9 L878.3,593.4 L271.2,1025.5 L85.2,247.4 Z" fill="url(#intro-cone-0)" />
          <path d="M682.0,162.9 L7.7,593.4 L614.8,1025.5 L800.8,247.4 Z" fill="url(#intro-cone-1)" />
        </g>
      </g>

      {/* Left lamp: swings around its yoke pivot (104.8, 149.2). */}
      <g className="intro-lamp intro-lamp-left">
        <path d="M126.7,47.7 L209.6,158.9 A26.1,79.8 54.6 0 1 79.6,251.4 L1.7,136.7 Z" fill="#2b2929" />
        <path d="M108.0,61.0 L190.1,172.8 L170.6,186.6 L89.2,74.4 Z" fill="#e682b8" opacity="0.35" />
        <path d="M126.7,47.7 L209.6,158.9 M1.7,136.7 L79.6,251.4" stroke="#e682b8" strokeWidth="1.5" fill="none" />
        <path d="M142.2,69.4 L17.2,158.4 M152.8,84.3 L27.8,173.3 M163.5,99.3 L38.4,188.3 M132.5,55.8 L7.5,144.8" stroke="#e682b8" strokeWidth="2" fill="none" />
        <ellipse className="intro-lens" cx="144.6" cy="205.1" rx="26.1" ry="79.8" transform="rotate(54.6 144.6 205.1)" stroke="#2b2929" strokeWidth="4" />
        <ellipse cx="144.6" cy="205.1" rx="26.1" ry="79.8" transform="rotate(54.6 144.6 205.1)" fill="none" stroke="#e682b8" strokeWidth="1.5" />
      </g>
      <g>
        <rect x="98.3" y="14.0" width="13.0" height="135.2" fill="#2b2929" />
        <rect x="98.3" y="14.0" width="2" height="135.2" fill="#e682b8" />
        <rect x="74.8" y="8.0" width="60" height="20" fill="#2b2929" />
        <circle cx="104.8" cy="149.2" r="15" fill="#2b2929" stroke="#e682b8" strokeWidth="4" />
        <circle cx="104.8" cy="149.2" r="5" fill="#e682b8" />
      </g>

      {/* Right lamp: the mirror image, pivot (781.2, 149.2). */}
      <g className="intro-lamp intro-lamp-right">
        <path d="M759.3,47.7 L676.4,158.9 A26.1,79.8 125.4 0 1 806.4,251.4 L884.3,136.7 Z" fill="#2b2929" />
        <path d="M778.0,61.0 L695.9,172.8 L715.4,186.6 L796.8,74.4 Z" fill="#e682b8" opacity="0.35" />
        <path d="M759.3,47.7 L676.4,158.9 M884.3,136.7 L806.4,251.4" stroke="#e682b8" strokeWidth="1.5" fill="none" />
        <path d="M743.8,69.4 L868.8,158.4 M733.2,84.3 L858.2,173.3 M722.5,99.3 L847.6,188.3 M753.5,55.8 L878.5,144.8" stroke="#e682b8" strokeWidth="2" fill="none" />
        <ellipse className="intro-lens" cx="741.4" cy="205.1" rx="26.1" ry="79.8" transform="rotate(125.4 741.4 205.1)" stroke="#2b2929" strokeWidth="4" />
        <ellipse cx="741.4" cy="205.1" rx="26.1" ry="79.8" transform="rotate(125.4 741.4 205.1)" fill="none" stroke="#e682b8" strokeWidth="1.5" />
      </g>
      <g>
        <rect x="774.7" y="14.0" width="13.0" height="135.2" fill="#2b2929" />
        <rect x="774.7" y="14.0" width="2" height="135.2" fill="#e682b8" />
        <rect x="751.2" y="8.0" width="60" height="20" fill="#2b2929" />
        <circle cx="781.2" cy="149.2" r="15" fill="#2b2929" stroke="#e682b8" strokeWidth="4" />
        <circle cx="781.2" cy="149.2" r="5" fill="#e682b8" />
      </g>
    </svg>
  );
}
