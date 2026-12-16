"use client";

import { useEffect, useId, useRef } from "react";
import { INK } from "./cutout/engine";
import { StageGear } from "./cutout/instruments";
import { Crowd, STAGE_CROWD, STAGE_ROWS } from "./cutout/crowd";

// "Too many stages are dark": the stage, drawn, dark, that lights up as you scroll to it
// (review round 2026-12-15-7, 1.B). The beams, cans and yokes are the splash artwork
// (public/brand/splash/, one 1200 × 1226 frame); the gear and the front row are drawn here
// and go through a print-grain filter, so they read as two-tone print like the lamps. The gear
// is the detailed set (cutout/instruments.tsx, review rounds 2026-12-16-1 to 7): faint in the
// dark, full once lit.
//
// Motion (globals.css .stage-scene): tied to scrolling, so it follows your thumb and can't
// get in the way. The light comes on with the intro's stutter, then the front row steps in.
// Without scroll-driven animations (or with reduced motion) the stage is simply lit.

const W = 1200;
const H = 1226;
const VIEW = "0 0 1200 1226"; // the whole splash frame, so the cans show
const splash = (name: string) => `/brand/splash/${name}.png`;

// Today's simpler gear, kept for the review rounds that compare against it (y 1080 is the floor).
export function Gear() {
  return (
    <>
      <rect x={196} y={828} width={208} height={252} rx={10} />
      <path d="M262,828 L262,806 L338,806 L338,828" />
      <circle cx={300} cy={918} r={50} />
      <circle cx={300} cy={1024} r={42} />
      <circle cx={232} cy={852} r={6} />
      <circle cx={256} cy={852} r={6} />
      <path d="M404,1060 C470,1075 520,1090 560,1078" fill="none" />
      <path d="M600,1040 L600,770 M600,1040 L556,1080 M600,1040 L644,1080 M600,1040 L600,1080" fill="none" />
      <rect x={590} y={716} width={20} height={58} rx={10} transform="rotate(-18 600 745)" />
      {/* the kit as in the animation's step 2 (Mía, 16 Dec): the kick with its port small, low
          and to the right; a crash on its own stand; a snare on a low stand beside the kick */}
      <circle cx={860} cy={990} r={88} />
      <circle cx={885} cy={1015} r={18} />
      <ellipse cx={746} cy={892} rx={57} ry={17} />
      <path d="M746,909 L746,1050" fill="none" />
      <path d="M746,1050 L714,1080 L778,1080 Z" />
      <rect x={952} y={930} width={80} height={46} />
      <ellipse cx={992} cy={930} rx={40} ry={11} />
      <path d="M992,976 L992,1050 M992,1050 L970,1080 M992,1050 L1014,1080" fill="none" />
      <path d="M106,1080 L1100,1080" fill="none" />
    </>
  );
}

function standing(x: number, y: number, s: number) {
  return {
    d: `M${x - 44 * s},${y} L${x - 44 * s},${y - 30 * s} Q${x - 44 * s},${y - 64 * s} ${x - 16 * s},${y - 68 * s} L${x + 16 * s},${y - 68 * s} Q${x + 44 * s},${y - 64 * s} ${x + 44 * s},${y - 30 * s} L${x + 44 * s},${y} Z`,
    head: { cx: x, cy: y - 98 * s, r: 26 * s },
  };
}

export function FrontRow() {
  return (
    <>
      {[180, 300, 430, 560, 690, 820, 950, 1070].map((x, i) => {
        const m = standing(x, 1226 + (i % 2) * 14, 1.15 + (i % 3) * 0.06);
        return (
          <g key={x}>
            <path d={m.d} />
            <circle {...m.head} />
          </g>
        );
      })}
    </>
  );
}

export function StageScene({ label }: { label: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const noise = useRef<SVGFETurbulenceElement>(null);
  const fid = `stage-grain-${useId().replace(/:/g, "")}`;

  // Keep the grain about 2 px on screen whatever size the stage is drawn at.
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const fit = () => noise.current?.setAttribute("baseFrequency", String(0.42 / Math.max(0.2, Math.min(svg.clientWidth / 1200, svg.clientHeight / 1226))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);

  return (
    <svg ref={ref} viewBox={VIEW} preserveAspectRatio="xMidYMid meet" className="stage-scene absolute inset-0 h-full w-full bg-brand-ink" role="img" aria-label={label}>
      <defs>
        <filter id={fid} filterUnits="userSpaceOnUse" x={0} y={0} width={1200} height={1226} colorInterpolationFilters="sRGB">
          <feTurbulence ref={noise} type="fractalNoise" baseFrequency={0.6} numOctaves={2} seed={11} result="noise" />
          <feComposite in="SourceAlpha" in2="noise" operator="arithmetic" k1={0} k2={1} k3={1} k4={-0.72} result="mix" />
          <feComponentTransfer in="mix" result="dots">
            <feFuncA type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feFlood floodColor="#e682b8" />
          <feComposite in2="dots" operator="in" />
        </filter>
      </defs>
      <image className="stage-light" href={splash("stage")} width={W} height={H} />
      {/* The stage's floor and its front lip (review round 2026-12-16-10), lit with the beams. */}
      <g className="stage-light">
        <g filter={`url(#${fid})`} fill="#fff">
          <path d="M190,1012 L1010,1012 L1092,1080 L108,1080 Z" opacity={0.92} />
          <rect x={108} y={1086} width={984} height={64} opacity={0.62} />
        </g>
        <path d="M190,1012 L1010,1012" stroke={INK} strokeWidth={4} opacity={0.7} />
      </g>
      <rect x={104} y={1079} width={992} height={8} fill={INK} />
      {/* The gear: the detailed print with its teal plate; faint in the dark, full once lit. */}
      <g className="stage-gear">
        <StageGear />
      </g>
      {/* The audience (round 2026-12-16-12): pink in the dark, then in ink against the light with
          a rim along their tops once it comes on; they step in as you scroll. */}
      <g className="stage-crowd">
        <g className="stage-dark">
          <Crowd lit={false} people={STAGE_CROWD} rows={STAGE_ROWS} fid={fid} />
        </g>
        <g className="stage-light">
          <Crowd lit people={STAGE_CROWD} fid={fid} />
        </g>
      </g>
      <image href={splash("yoke-left")} width={W} height={H} />
      <image href={splash("yoke-right")} width={W} height={H} />
      <image href={splash("can-left-off")} width={W} height={H} />
      <image href={splash("can-right-off")} width={W} height={H} />
      <image className="stage-light" href={splash("can-left-on")} width={W} height={H} />
      <image className="stage-light" href={splash("can-right-on")} width={W} height={H} />
    </svg>
  );
}
