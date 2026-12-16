"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { INK, PaperFilter } from "./engine";

// The detailed instruments' printing (review rounds 2026-12-16-1 to 7): each object is an ink body
// with its shapes printed pink in the brand's grain, shaded so the print breaks into dots on its
// far side, like the cans. Used by the stage ("Too many stages are dark") and the waitlist amp.

// A drawing in two inks on the dark: `ink` shapes cut the light, `print` shapes (drawn white)
// come out pink and grainy, `cut` shapes are ink again on top of the pink (holes, knobs, strings),
// `over` prints pink again on top of those (chrome plates on a pickguard). With `place`, it's
// drawn inside a bigger drawing at that spot, with no background of its own.
export function Print({
  w,
  h,
  ink,
  print,
  cut,
  over,
  className,
  place,
  plate,
  edge = 1,
}: {
  w: number;
  h: number;
  ink?: ReactNode;
  print: ReactNode;
  cut?: ReactNode;
  over?: ReactNode;
  className?: string;
  place?: { x: number; y: number; width: number; height: number };
  /** A second ink printed under the pink, off register by dx, dy (in the units `place` is given in; review round 2026-12-16-9). */
  plate?: { color: string; dx: number; dy: number };
  /** How wide the black edge is, 1 as decided, 0 for none. */
  edge?: number;
}) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  // how big it's drawn on screen, so the grain stays the same size however small it is (drawn
  // small in the phone tiles, a floor of 0.2 made the grain coarse enough to hole the pink)
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.max(0.04, el.getBoundingClientRect().width / w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <svg ref={ref} viewBox={`0 0 ${w} ${h}`} {...(place ?? { className: className ?? "block h-auto w-full" })} overflow="visible" aria-hidden>
      <defs>
        <PaperFilter id={`${id}-p`} color="#e682b8" scale={scale} height={h} />
        {plate && <PaperFilter id={`${id}-pp`} color={plate.color} scale={scale} height={h} />}
        {/* the object's ink body: its printed shapes, filled solid and a little wider, so it holds
            its shape where the light behind it is pink too (the cans are ink bodies too) */}
        <filter id={`${id}-body`} filterUnits="userSpaceOnUse" x={-40} y={-40} width={w + 80} height={h + 80}>
          <feComponentTransfer in="SourceAlpha" result="solid">
            <feFuncA type="discrete" tableValues="0 1 1 1 1" />
          </feComponentTransfer>
          {/* the same width on screen for every object, however much it's scaled on the stage
              (Mía, round 6: only the mic and the crash seemed to have a black edge) */}
          <feMorphology in="solid" operator="dilate" radius={(place ? 2.4 / (place.width / w) : 3) * edge} result="wide" />
          <feFlood floodColor={INK} />
          <feComposite in2="wide" operator="in" />
        </filter>
        {/* shading: full ink on the lit side, thinning into dots on the far side */}
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity={1} />
          <stop offset="0.55" stopColor="#fff" stopOpacity={0.9} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.5} />
        </linearGradient>
        <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity={0.55} />
          <stop offset="0.35" stopColor="#fff" stopOpacity={1} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.45} />
        </linearGradient>
        {/* a speaker cone: a solid dust cap, a shadow under it, lit then falling into dots at the rim */}
        <radialGradient id={`${id}-cone`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.16" stopColor="#fff" stopOpacity={1} />
          <stop offset="0.2" stopColor="#fff" stopOpacity={0.6} />
          <stop offset="0.36" stopColor="#fff" stopOpacity={0.96} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.5} />
        </radialGradient>
        {/* chrome lit from the top left: bright corner, falling off to dots */}
        <linearGradient id={`${id}-corner`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={1} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0.85} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.4} />
        </linearGradient>
        <radialGradient id={`${id}-head`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity={1} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.5} />
        </radialGradient>
      </defs>
      <style>{`.sh-${id}{fill:url(#${id}-shade)}.ch-${id}{fill:url(#${id}-chrome)}.hd-${id}{fill:url(#${id}-head)}.cn-${id}{fill:url(#${id}-cone)}.co-${id}{fill:url(#${id}-corner)}`}</style>
      {!place && <rect width={w} height={h} fill={INK} />}
      {ink && <g fill={INK}>{ink}</g>}
      <g filter={`url(#${id}-body)`} fill="#fff" stroke="#fff" strokeLinejoin="round">
        <ShadeIds.Provider value={id}>{print}</ShadeIds.Provider>
      </g>
      {plate && (
        // the offset in the bigger drawing's units, so every piece is off by the same amount
        <g transform={`translate(${plate.dx / (place ? place.width / w : 1)} ${plate.dy / (place ? place.width / w : 1)})`}>
          <g filter={`url(#${id}-pp)`} fill="#fff" stroke="#fff" strokeLinejoin="round">
            <ShadeIds.Provider value={id}>{print}</ShadeIds.Provider>
          </g>
        </g>
      )}
      <g filter={`url(#${id}-p)`} fill="#fff" stroke="#fff" strokeLinejoin="round" data-shade={id}>
        <ShadeIds.Provider value={id}>{print}</ShadeIds.Provider>
      </g>
      {cut && <g fill={INK} stroke={INK}>{cut}</g>}
      {over && (
        <g filter={`url(#${id}-p)`} fill="#fff" stroke="#fff" strokeLinejoin="round">
          <ShadeIds.Provider value={id}>{over}</ShadeIds.Provider>
        </g>
      )}
    </svg>
  );
}

// the gradient class names of the Print the shape sits in
const ShadeIds = createContext("");
export const useShade = () => {
  const id = useContext(ShadeIds);
  return { shade: `sh-${id}`, chrome: `ch-${id}`, head: `hd-${id}`, cone: `cn-${id}`, corner: `co-${id}` };
};

// A finer print grain than the brand's, for details inside a piece.
export function FineGrain({ id, color }: { id: string; color: string }) {
  return (
    <filter id={id} colorInterpolationFilters="sRGB" filterUnits="objectBoundingBox" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency={1.4} numOctaves={1} seed={3} result="noise" />
      <feComposite in="SourceGraphic" in2="noise" operator="arithmetic" k1={0} k2={1} k3={1} k4={-0.5} result="mix" />
      <feComponentTransfer in="mix" result="dots">
        <feFuncA type="discrete" tableValues="0 1" />
      </feComponentTransfer>
      <feFlood floodColor={color} />
      <feComposite in2="dots" operator="in" />
    </filter>
  );
}

