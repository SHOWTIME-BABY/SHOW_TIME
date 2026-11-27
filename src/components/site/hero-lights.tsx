"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { IntroTrace } from "./intro-trace";
import { beamHalves, downTilt } from "./light-beams";

// The two stage lights hanging over the hero name (desktop only).
//
// Arrival (once per visit, never with reduced motion), from Mía's "Animation"
// frames in Wonder (Website page):
//   0. lines of light trace the two lights (intro-trace.tsx), then they appear
//   1. black stage, the cans off, pointing down
//   2. they tilt in and light up; the beams meet under the name and its
//      middle glows pink
//   3. the lights flicker off, 4. then on again
//   5. the pink hero takes over; the cans stay, adding light to the name.
// Timing lives in globals.css (html.intro-pending …). Whether it plays is
// decided before paint by the inline script in hero.tsx.
//
// After that, the cans follow the mouse, and the glow on the name and a soft
// light on the hero follow where they point.
//
// Geometry is Mía's frame: a 1392-wide box (the name's width at a 1440
// screen) whose top sits 249.11 above the name. Everything scales with --u.

export const INTRO_SEEN_KEY = "st-intro-seen";

type Side = {
  yoke: Box;
  can: Box;
  beam: Box;
  knob: [number, number]; // where the can hangs from the yoke (the pivot)
  pivotInCan: [number, number];
  litDeg: number; // the can's angle in the lit pose, relative to the logo
  aimDeg: number; // direction the light points in the lit pose (screen degrees)
};
type Box = [x: number, y: number, w: number, h: number];

const LEFT: Side = {
  yoke: [182, 0, 42, 108],
  can: [132.5, 27, 145, 144],
  beam: [205.2, 100.4, 556.5, 564],
  knob: [202.9, 96.1],
  pivotInCan: [70.4, 69.1],
  litDeg: -9.93,
  aimDeg: 44.63,
};
const RIGHT: Side = {
  yoke: [1084, 7.7, 41, 108],
  can: [1030.5, 34.7, 142, 144],
  beam: [568.2, 100.9, 566.5, 493.5],
  knob: [1104.5, 103.8],
  pivotInCan: [74, 69.1],
  litDeg: 5.33,
  aimDeg: 130.77,
};
const FRAME_W = 1392;
const NAME_TOP = 249.11;
const MAX_SWING = 38; // degrees either side of the lit pose
const DROP = 60; // how much closer to the name the cans may hang on short windows

const u = (n: number) => `calc(var(--u) * ${n})`;
const box = ([x, y, w, h]: Box): CSSProperties => ({ left: u(x), top: u(y), width: u(w), height: u(h) });
const src = (name: string) => `/brand/intro/${name}.png`;

export function HeroLights({ name, nameClassName, skipLabel }: { name: string; nameClassName: string; skipLabel: string }) {
  const lightsRef = useRef<HTMLDivElement>(null);

  const frontRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<HTMLDivElement>(null);

  // Size the lights so the cans always hang between the top text and the
  // name. They scale with the name's width, but on wide, short windows that
  // would push them up into the sentence and button, so they shrink to fit
  // and stay centred over the name.
  useLayoutEffect(() => {
    const back = lightsRef.current;
    const front = frontRef.current;
    const header = back?.closest("header");
    const wrap = back?.parentElement;
    const topRow = header?.querySelector(".hero-ui");
    if (!back || !front || !header || !wrap || !topRow) return;
    const fit = () => {
      const name = wrap.getBoundingClientRect();
      const top = topRow.getBoundingClientRect();
      const room = name.top - top.bottom - 16; // space between the top text and the name
      const byWidth = name.width / FRAME_W;
      // The cans may drop up to DROP closer to the name (their bottoms stay
      // just above it), which lets them stay bigger before shrinking.
      const byHeight = room / (NAME_TOP - DROP);
      const unit = Math.max(0.55, Math.min(byWidth, byHeight));
      const shift = Math.max(0, Math.min(DROP * unit, NAME_TOP * unit - room));
      for (const layer of [back, front, traceRef.current]) {
        if (!layer) continue;
        layer.style.setProperty("--u", `${unit}px`);
        layer.style.setProperty("--drop", `${shift}px`);
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = lightsRef.current;
    const header = el?.closest("header");
    const root = document.documentElement;
    if (!el || !header) return;
    let stopMouse = () => {};

    // After the arrival: the cans follow the mouse (fine pointers only).
    const followMouse = () => {
      if (!matchMedia("(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
      let frame = 0;
      const aim = (side: Side, x: number, y: number, rect: DOMRect, unit: number) => {
        const kx = rect.left + side.knob[0] * unit;
        const ky = rect.top + side.knob[1] * unit;
        const deg = (Math.atan2(y - ky, x - kx) * 180) / Math.PI;
        let delta = deg - side.aimDeg;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        return Math.max(-MAX_SWING, Math.min(MAX_SWING, delta));
      };
      const onMove = (e: PointerEvent) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          if (rect.bottom < 0) return; // scrolled past the hero
          const unit = rect.width / FRAME_W;
          header.style.setProperty("--aim-l", `${aim(LEFT, e.clientX, e.clientY, rect, unit)}deg`);
          header.style.setProperty("--aim-r", `${aim(RIGHT, e.clientX, e.clientY, rect, unit)}deg`);
          const gx = ((e.clientX - rect.left) / rect.width) * 100;
          header.style.setProperty("--gx", `${Math.max(8, Math.min(92, gx))}%`);
          const hr = header.getBoundingClientRect();
          header.style.setProperty("--mx", `${e.clientX - hr.left}px`);
          header.style.setProperty("--my", `${e.clientY - hr.top}px`);
          header.classList.add("lights-follow");
        });
      };
      const reset = () => {
        header.style.removeProperty("--aim-l");
        header.style.removeProperty("--aim-r");
        header.style.removeProperty("--gx");
        header.classList.remove("lights-follow");
      };
      window.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", reset);
      stopMouse = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", reset);
      };
    };

    if (!root.classList.contains("intro-pending")) {
      followMouse();
      return () => stopMouse();
    }

    // Arrival: remember it, end it on time, or on Skip / Escape.
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {}
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      root.classList.remove("intro-pending");
      followMouse();
    };
    const timer = window.setTimeout(finish, 5900);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("intro-skip", finish);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("intro-skip", finish);
      stopMouse();
    };
  }, []);

  const sideLayer = (side: Side, key: "l" | "r", part: "beam" | "can") => {
    const name = key === "l" ? "left" : "right";
    const origin = `${u(side.knob[0])} ${u(side.knob[1])}`;
    return (
      <div className={`lights-swing lights-swing-${key}`} style={{ transformOrigin: origin, ["--tilt-from" as string]: `${downTilt(name, side, 0.5).toFixed(2)}deg` }}>
        {part === "beam" ? (
          // The whole cone: the art's half from one end of the lens, and its mirror from the other.
          beamHalves(name, side, 0.5).map((half, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- small decorative layers, animated with CSS
            <img
              key={i}
              className="lights-piece lights-beam"
              style={{ ...box(half.box), ...(half.transform ? { transform: half.transform, transformOrigin: `${u(half.origin![0])} ${u(half.origin![1])}` } : {}) }}
              src={src(`beam-${name}`)}
              alt=""
            />
          ))
        ) : (
          <div
            className="lights-piece"
            style={{
              ...box(side.can),
              transformOrigin: `${u(side.pivotInCan[0])} ${u(side.pivotInCan[1])}`,
              transform: `rotate(${side.litDeg}deg)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="lights-fill" src={src(`can-${name}-off`)} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="lights-fill lights-lens" src={src(`can-${name}-on`)} alt="" />
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Behind the name: the two beams. */}
      <div ref={lightsRef} aria-hidden className="hero-lights lights-back" style={{ top: u(-NAME_TOP), height: u(602.7) }}>
        {sideLayer(LEFT, "l", "beam")}
        {sideLayer(RIGHT, "r", "beam")}
      </div>
      {/* The name as the dark stage shows it (lit in the middle), over the real one during the arrival. */}
      <span aria-hidden className={`${nameClassName} hero-name-stage`}>
        {name}
      </span>
      {/* In front of the name: the cans and their yokes. */}
      <div ref={frontRef} aria-hidden className="hero-lights lights-front" style={{ top: u(-NAME_TOP), height: u(602.7) }}>
        {sideLayer(LEFT, "l", "can")}
        {sideLayer(RIGHT, "r", "can")}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="lights-piece" style={box(LEFT.yoke)} src={src("yoke-left")} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="lights-piece" style={box(RIGHT.yoke)} src={src("yoke-right")} alt="" />
      </div>
      <IntroTrace ref={traceRef} className="hero-lights intro-trace" style={{ top: u(-NAME_TOP), height: u(602.7) }} />
      <div aria-hidden className="intro-backdrop" />
      {/* Shown by CSS only while the arrival plays. */}
      <button type="button" className="intro-skip" onClick={() => document.dispatchEvent(new Event("intro-skip"))}>
        {skipLabel}
      </button>
    </>
  );
}
