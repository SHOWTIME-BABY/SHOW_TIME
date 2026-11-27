"use client";

import { useEffect, type CSSProperties } from "react";
import { INTRO_SEEN_KEY } from "./hero-lights";
import { IntroTrace } from "./intro-trace";
import { beamHalves, downTilt } from "./light-beams";

// Phones: the two stage lights over the name stacked like the logo
// ("show" over "time"). Same pieces as desktop, no mouse following.
//
// Arrival (once per visit, never with reduced motion), shorter than desktop:
// lines of light trace the lights, then the cans appear, off, pointing down · they tilt in · they light up with a stutter ·
// on the last flicker the pink floods in (about 2.6s in all). Timing lives in
// globals.css (html.intro-pending-m …); hero.tsx decides before paint.
//
// Geometry: a 358-wide frame (a 390 screen minus the gutters), scaled with
// --m. Once lit, everything sits exactly as in the logo print (the logo's
// 600-wide frame scaled by 358/600; positions from make_intro_layers.py),
// with the beams crossing over the top of "show".

type Box = [x: number, y: number, w: number, h: number];
type Side = { yoke: Box; can: Box; beam: Box; knob: [number, number]; pivotInCan: [number, number]; litDeg: number };

const LEFT: Side = {
  yoke: [30.1, 3.3, 24.8, 64.4],
  can: [0.6, 19.4, 86.5, 85.6],
  beam: [56.8, 66.9, 332.1, 336.5],
  knob: [42.6, 60.6],
  pivotInCan: [42, 41.2],
  litDeg: 0,
};
const RIGHT: Side = {
  yoke: [305.2, 3.3, 24.5, 64.4],
  can: [273.3, 19.4, 84.7, 85.6],
  beam: [-30.9, 66.7, 338, 294.5],
  knob: [317.4, 60.6],
  pivotInCan: [44.2, 41.2],
  litDeg: 0,
};
// Frame units per pixel of the light art (the logo frame is 600 wide, the art is drawn at 2×).
const ART_SCALE = (358 / 600) * 0.5;
// The name starts 110 down the frame: hero.tsx pads the name by that much.

const m = (n: number) => `calc(var(--m) * ${n})`;
const box = ([x, y, w, h]: Box): CSSProperties => ({ left: m(x), top: m(y), width: m(w), height: m(h) });
const src = (name: string) => `/brand/intro/${name}.png`;

export function HeroLightsMobile({ stageName, skipLabel }: { stageName: React.ReactNode; skipLabel: string }) {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("intro-pending-m")) return;
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {}
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      root.classList.remove("intro-pending-m");
    };
    const timer = window.setTimeout(finish, 3230);
    document.addEventListener("intro-skip", finish);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("intro-skip", finish);
    };
  }, []);

  const swing = (side: Side, key: "l" | "r", part: "beam" | "can") => {
    const name = key === "l" ? "left" : "right";
    return (
      <div className={`mlights-swing mlights-swing-${key}`} style={{ transformOrigin: `${m(side.knob[0])} ${m(side.knob[1])}`, ["--tilt-from" as string]: `${downTilt(name, side, ART_SCALE).toFixed(2)}deg` }}>
        {part === "beam" ? (
          // One half-beam per can at the logo's angle, matched like desktop's (light-beams.ts):
          // the same art for both lights, starting at the lens tip.
          (() => {
            const half = beamHalves(name, side, ART_SCALE, true)[0];
            return (
              // eslint-disable-next-line @next/next/no-img-element -- small decorative layers, animated with CSS
              <img
                className="mlights-piece mlights-beam"
                style={{ ...box(half.box), transform: half.transform, transformOrigin: `${m(half.origin[0])} ${m(half.origin[1])}` }}
                src={src(half.src)}
                alt=""
              />
            );
          })()
        ) : (
          <div
            className="mlights-piece"
            style={{
              ...box(side.can),
              transformOrigin: `${m(side.pivotInCan[0])} ${m(side.pivotInCan[1])}`,
              transform: `rotate(${side.litDeg}deg)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mlights-fill" src={src(`can-${name}-off`)} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mlights-fill mlights-lens" src={src(`can-${name}-on`)} alt="" />
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div aria-hidden className="mlights mlights-back" style={{ top: 0 }}>
        {swing(LEFT, "l", "beam")}
        {swing(RIGHT, "r", "beam")}
      </div>
      {/* The name as the dark stage shows it, over the real one during the arrival. */}
      <span aria-hidden className="mlights-stage-name">{stageName}</span>
      <div aria-hidden className="mlights mlights-front" style={{ top: 0 }}>
        {swing(LEFT, "l", "can")}
        {swing(RIGHT, "r", "can")}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mlights-piece" style={box(LEFT.yoke)} src={src("yoke-left")} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mlights-piece" style={box(RIGHT.yoke)} src={src("yoke-right")} alt="" />
      </div>
      <IntroTrace phone className="mlights intro-trace-m" style={{ top: 0 }} />
      <div aria-hidden className="mintro-backdrop" />
      <button type="button" className="mintro-skip" onClick={() => document.dispatchEvent(new Event("intro-skip"))}>
        {skipLabel}
      </button>
    </>
  );
}
