"use client";

import { useId, useRef, type ReactNode } from "react";
import { INK, cut, useSceneClock } from "./engine";
import { DetailedAmp, micSmall } from "./instruments";
import { Print } from "./print";
import { Flat, Grain, Lit, Seated, heldArchtop, heldJaguar, teal, useFreq, type Hair } from "./people";

// The end of the page (review rounds 2026-12-15-8 and -9, then 2026-12-16-12 "complex"): the room
// fills. Tables and their chairs land on the beat, people walk in and sit, two musicians walk in
// with their gig bags and take the little stage, and its light comes on. In the dark everyone
// prints pink; once the light is on, the room turns to ink with a pink edge on the stage's side,
// and the band plays inside the cone in the detailed print with its teal plate. A strip between
// the buttons and the last line, so it never covers the words. Plays once (about 5 s) when it
// comes into view.

const STRIP = 270;
const FLOOR = 250;
const TABLE_TOP = FLOOR - 52;
const RS = 0.62; // people's scale here
const TABLES = [150, 330, 530];
const LIGHT_ON = 4.2;
const CONE = `M770,40 L850,40 L950,${FLOOR} L690,${FLOOR} Z`;

const table = (x: number) => (
  <g key={x}>
    <rect x={x - 50} y={TABLE_TOP} width={100} height={9} />
    <rect x={x - 4} y={TABLE_TOP + 9} width={8} height={43} />
    <rect x={x - 22} y={FLOOR - 4} width={44} height={4} />
  </g>
);

// to the left of a table (knees under it) or to its right, all facing the stage; who walks in
// from where, when, and how long it takes
const GUESTS: { x: number; hair: Hair; from: number; at: number; walk: number }[] = [
  { x: 84, hair: "bun", from: -80, at: 0.6, walk: 1.6 },
  { x: 264, hair: "long", from: 1040, at: 0.9, walk: 2.2 },
  { x: 400, hair: "cap", from: 1040, at: 1.4, walk: 2.1 },
  { x: 464, hair: "beanie", from: -80, at: 1.8, walk: 2.0 },
  { x: 600, hair: "long", from: 1040, at: 2.4, walk: 1.8 },
];
const BAND = [
  { x: 790, at: 1.6, walk: 2.0, hair: "curly" as Hair, dress: false, held: heldJaguar },
  { x: 856, at: 2.1, walk: 2.0, hair: "long" as Hair, dress: true, held: heldArchtop },
];

const AMP_K = 0.327;
const AMP = { x: 722 - 200 * AMP_K, y: FLOOR - 430 * AMP_K, width: 400 * AMP_K, height: 440 * AMP_K };
const MIC_K = 0.39;
const MIC = { x: 900 - 200 * MIC_K, y: FLOOR - 421 * MIC_K, width: 400 * MIC_K, height: 440 * MIC_K };

const along = (t: number, a: number, b: number) => cut(Math.min(1, Math.max(0, (t - a) / (b - a))));

export function ClosingScene() {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const freq = useFreq(svg, 960);
  const fid = `room-${useId().replace(/:/g, "")}`;
  const { time: t } = useSceneClock(5.2, box);
  const lit = t >= LIGHT_ON;
  const light = along(t, LIGHT_ON, LIGHT_ON + 0.3);
  const playing = along(t, LIGHT_ON + 0.2, LIGHT_ON + 0.3);
  const paint = (node: ReactNode, key: string | number, dx = 3) => <g key={key}><Lit lit={lit} fid={fid} dx={dx}>{node}</Lit></g>;
  const walker = (x: number, hair: Hair, dress: boolean, key: string) => (
    <g key={key} transform={`translate(${x} ${FLOOR}) scale(${RS})`}>
      <Lit lit={false} fid={fid}><Flat hair={hair} dress={dress} stride={Math.floor(t * 4) % 2 ? 16 : -16} /></Lit>
    </g>
  );
  return (
    <div ref={box} className="w-full max-w-[960px]">
      <svg ref={svg} viewBox={`0 0 960 ${STRIP}`} className="block h-auto w-full bg-brand-ink" aria-hidden>
        <defs>
          <Grain id={fid} freq={freq} />
          <clipPath id={`${fid}-cone`}><path d={CONE} /></clipPath>
        </defs>
        {/* the little stage's light */}
        <g filter={`url(#${fid})`} fill="#fff" opacity={light}><path d={CONE} /></g>
        {/* the band and its gear once they play: only what the light is on shows */}
        {playing > 0 && (
          <g clipPath={`url(#${fid}-cone)`} opacity={playing}>
            <DetailedAmp lite place={AMP} plate={teal(1)} />
            <Print {...micSmall} plate={teal(1)} place={MIC} />
            {BAND.map((b) => (
              <g key={b.x} transform={`translate(${b.x} ${FLOOR}) scale(${RS})`}>
                <g fill={INK}><Flat hair={b.hair} dress={b.dress} /></g>
                {b.held((k, turn) => teal(RS * k, turn))((p) => p)}
              </g>
            ))}
          </g>
        )}
        {/* the musicians walking in with their gig bags, until they play */}
        {BAND.map((b) => {
          if (t < b.at || t >= LIGHT_ON + 0.25) return null;
          const e = along(t, b.at, b.at + b.walk);
          return (
            <g key={b.x} transform={`translate(${1040 + (b.x - 1040) * e} ${FLOOR}) scale(${RS})`}>
              <Lit lit={false} fid={fid}>
                <Flat hair={b.hair} dress={b.dress} stride={e < 1 ? (Math.floor(t * 4) % 2 ? 16 : -16) : 0} />
                <rect x={6} y={-196} width={20} height={118} rx={9} transform="rotate(14 16 -137)" />
              </Lit>
            </g>
          );
        })}
        {/* the guests: walking in, then seated */}
        {GUESTS.map((g) => {
          if (t < g.at) return null;
          const e = along(t, g.at, g.at + g.walk);
          if (e < 1) return walker(g.from + (g.x - g.from) * e, g.hair, false, `w${g.x}`);
          return paint(<g transform={`translate(${g.x} ${FLOOR}) scale(${RS})`}><Seated hair={g.hair} part="person" /></g>, `s${g.x}`);
        })}
        {/* tables and chairs land on the beat */}
        {TABLES.map((x, i) => {
          const e = along(t, 0.1 + i * 0.18, 0.4 + i * 0.18);
          const chairs = GUESTS.filter((g) => Math.abs(g.x - x) < 80);
          return (
            <g key={x} transform={`translate(0 ${40 * (1 - e)})`} opacity={e}>
              {paint(
                <>
                  {chairs.map((g) => <g key={g.x} transform={`translate(${g.x} ${FLOOR}) scale(${RS})`}><Seated hair={g.hair} part="chair" /></g>)}
                  {table(x)}
                </>,
                `t${x}`,
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
