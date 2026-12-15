"use client";

import { useMemo, useRef } from "react";
import type { Locale } from "@/i18n/config";
import { INK, Stage, W, label, useSceneClock, type Piece } from "./engine";
import { Person, TriangleHeld, drummer, player } from "./figures";

// "From a free Thursday to showtime", told as stage life (review rounds 2026-12-15-8 and -9):
// one short cut-paper scene per step, above the app pieces that prove it. They read as one
// story: the night is posted, an artist checks the stage, the booker picks them, their band
// plays. Each plays once (about 2.5 s) when it comes into view. On the page they print in
// negative (pink forms on ink) so each tile keeps its dark edge on the pink section.

export type SceneStep = 1 | 2 | 3 | 4;

// The words drawn into the scenes: the poster matches the posted night in the app piece
// (Sat 12 Dec), the labels name the gear the artist sees.
type SceneWords = { day: string; wanted: string; amp: string; mics: string; kit: string };
export const sceneWords: Record<Locale, SceneWords> = {
  fr: { day: "SAM", wanted: "groupe recherché", amp: "ampli + tête", mics: "2 micros", kit: "batterie complète" },
  en: { day: "SAT", wanted: "band wanted", amp: "amp + head", mics: "2 mics", kit: "full kit" },
};
export const sceneDurations: Record<SceneStep, number> = { 1: 2.6, 2: 2.6, 3: 3.2, 4: 2.6 };

export const scenes = (w: SceneWords): Piece[][] => [
  // 1. The venue posts the night. A close-up of the table shrinks back to a bar table and
  //    uncovers the poster on the wall; a soda fizzes on the table.
  [
    { color: "ink", keys: [], draw: () => <rect x={150} y={60} width={300} height={360} /> },
    {
      color: "pink",
      keys: [{ t: 0.85, a: 0 }, { t: 1.2, a: 1 }],
      draw: () => (
        <g>
          {label(180, 140, w.day, 54)}
          {label(180, 250, "12", 120)}
          {label(182, 320, w.wanted, 30)}
        </g>
      ),
    },
    {
      color: "ink",
      at: [740, 409],
      keys: [{ t: 0, s: 32, y: -150 }, { t: 0.9, s: 1, y: 0 }],
      draw: () => (
        <g>
          <rect x={600} y={400} width={280} height={18} />
          <rect x={733} y={418} width={14} height={110} />
          <rect x={696} y={522} width={88} height={10} />
        </g>
      ),
    },
    {
      color: "ink",
      keys: [{ t: 0.95, y: -30, a: 0 }, { t: 1.2, y: 0, a: 1 }],
      draw: () => (
        <g>
          <path d="M688,326 L692,400 L732,400 L736,326" fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
          <rect x={692} y={350} width={40} height={50} />
          <rect x={720} y={300} width={5} height={60} transform="rotate(14 722 330)" />
        </g>
      ),
    },
    {
      // bubbles rise through the soda for a few seconds, then it goes flat
      color: "pink",
      keys: [{ t: 1.2, a: 0 }, { t: 1.3, a: 1 }],
      draw: (time) => (
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const p = (time * 0.8 + i * 0.143) % 1;
            if (time > 6) return null;
            return <circle key={i} cx={698 + ((i * 11) % 28)} cy={396 - p * 44} r={2.5 + (i % 3)} />;
          })}
        </g>
      ),
    },
  ],
  // 2. Artists see the stage first. A spotlight opens; the amp cab, then its head drops on it;
  //    the mic; the kick drum, then the rest of the kit. An artist with a gig bag walks up to look.
  [
    { color: "ink", at: [600, 270], keys: [{ t: 0, s: 0 }, { t: 0.5, s: 1 }], draw: () => <circle cx={600} cy={270} r={250} /> },
    { color: "pink", keys: [{ t: 0.55, a: 0 }, { t: 0.8, a: 1 }], draw: () => <rect x={440} y={300} width={110} height={104} /> },
    { color: "ink", keys: [{ t: 0.55, a: 0 }, { t: 0.8, a: 1 }], draw: () => <g><circle cx={470} cy={352} r={22} /><circle cx={520} cy={352} r={22} /></g> },
    { color: "pink", keys: [{ t: 0.85, y: -330 }, { t: 1.15, y: 0 }], draw: () => <rect x={436} y={262} width={118} height={34} /> },
    { color: "ink", keys: [{ t: 0.85, y: -330 }, { t: 1.15, y: 0 }], draw: () => <g>{[452, 470, 488, 506].map((x) => <circle key={x} cx={x} cy={279} r={5} />)}</g> },
    {
      color: "pink",
      keys: [{ t: 1.2, a: 0 }, { t: 1.45, a: 1 }],
      draw: () => (
        <g>
          <rect x={606} y={250} width={8} height={154} />
          <rect x={596} y={210} width={24} height={50} rx={12} transform="rotate(-14 608 235)" />
          <ellipse cx={610} cy={404} rx={34} ry={7} />
        </g>
      ),
    },
    { color: "pink", keys: [{ t: 1.45, a: 0 }, { t: 1.7, a: 1 }], draw: () => <circle cx={730} cy={358} r={46} /> },
    { color: "ink", keys: [{ t: 1.45, a: 0 }, { t: 1.7, a: 1 }], draw: () => <circle cx={743} cy={371} r={10} /> }, // the kick's port: small, low and to the right (Mía)
    {
      color: "pink",
      keys: [{ t: 1.85, a: 0 }, { t: 2.1, a: 1 }],
      draw: () => (
        <g>
          {/* a crash on its stand (Mía: no floating cymbals), and a snare on its own low stand
              beside the kick (Mía: not sprouting from the middle; no tall stand) */}
          <ellipse cx={670} cy={306} rx={30} ry={9} />
          <rect x={668} y={306} width={5} height={98} />
          <path d="M670,390 L652,404 L688,404 Z" />
          <rect x={778} y={326} width={42} height={24} />
          <ellipse cx={799} cy={326} rx={21} ry={6} />
          <rect x={797} y={350} width={5} height={36} />
          <path d="M799,382 L788,404 L793,404 L799,392 L805,404 L810,404 Z" />
        </g>
      ),
    },
    { color: "ink", keys: [{ t: 0.95, a: 0 }, { t: 1.2, a: 1 }], draw: () => label(30, 80, w.amp, 30) },
    { color: "ink", keys: [{ t: 1.3, a: 0 }, { t: 1.55, a: 1 }], draw: () => label(30, 124, w.mics, 30) },
    { color: "ink", keys: [{ t: 1.95, a: 0 }, { t: 2.2, a: 1 }], draw: () => label(30, 168, w.kit, 30) },
    { color: "ink", keys: [{ t: 0.4, x: -320 }, { t: 2.2, x: 0 }], draw: (time) => <g transform="translate(230 520) scale(1.15)"><Person time={time} walking={time < 2.2} bag /></g> },
  ],
  // 3. The booker chooses. Three artists on the band; the light falls on one, the other two
  //    vanish completely; the band opens to the sides and shows their band.
  [
    { color: "ink", keys: [{ t: 0, x: -W }, { t: 0.5, x: 0 }, { t: 2.0, x: 0 }, { t: 2.5, x: -520 }], draw: () => <rect x={0} y={150} width={482} height={360} /> },
    { color: "ink", keys: [{ t: 0, x: -W }, { t: 0.5, x: 0 }, { t: 2.0, x: 0 }, { t: 2.5, x: 520 }], draw: () => <rect x={478} y={150} width={482} height={360} /> },
    ...[300, 660].map((x, i) => ({
      color: "pink" as const,
      keys: [{ t: 0.55 + i * 0.3, a: 0 }, { t: 0.85 + i * 0.3, a: 1 }, { t: 1.6, a: 1 }, { t: 1.9, a: 0 }],
      // one empty-handed, one holding up a triangle and its beater
      draw: () => <g transform={`translate(${x} 480) scale(1.2)`}><Person />{i === 1 && <TriangleHeld />}</g>,
    })),
    { color: "pink", keys: [{ t: 0.7, a: 0 }, { t: 1.0, a: 1 }, { t: 1.5, a: 1 }, { t: 1.55, a: 0 }], draw: () => <g transform="translate(480 480) scale(1.2)"><Person bag dress /></g> },
    { color: "pink", keys: [{ t: 1.3, a: 0 }, { t: 1.5, a: 1 }, { t: 2.0, a: 1 }, { t: 2.3, a: 0 }], draw: () => <path d="M440,0 L520,0 L570,510 L390,510 Z" /> },
    { color: "ink", keys: [{ t: 1.5, a: 0 }, { t: 1.6, a: 1 }], draw: () => <g transform="translate(480 480) scale(1.2)"><Person bag dress /></g> },
    ...player("ink", [{ t: 2.35, x: -60, a: 0 }, { t: 2.75, x: 0, a: 1 }], "translate(240 480) scale(1.2)", true),
    ...drummer("ink", [{ t: 2.5, x: 60, a: 0 }, { t: 2.9, x: 0, a: 1 }], "translate(730 480) scale(1.2)"),
  ],
  // 4. It's showtime. The same band on the stage, big and clear; the crowd rises in front; 21:00.
  [
    { color: "ink", keys: [{ t: 0, y: 140 }, { t: 0.4, y: 0 }], draw: () => <rect x={80} y={404} width={800} height={34} /> },
    ...drummer("ink", [{ t: 0.3, y: -40, a: 0 }, { t: 0.7, y: 0, a: 1 }], "translate(700 404) scale(1.35)"),
    ...player("ink", [{ t: 0.4, x: -120, a: 0 }, { t: 0.85, x: 0, a: 1 }], "translate(250 404) scale(1.35)", true),
    ...player("ink", [{ t: 0.5, x: 120, a: 0 }, { t: 0.95, x: 0, a: 1 }], "translate(480 404) scale(1.35)", false, true),
    {
      color: "ink",
      keys: [{ t: 0.95, a: 0 }, { t: 1.15, a: 1 }],
      draw: () => (
        <g>
          <rect x={426} y={250} width={8} height={154} />
          <rect x={416} y={210} width={26} height={52} rx={13} transform="rotate(14 430 236)" />
          <ellipse cx={430} cy={404} rx={36} ry={7} />
        </g>
      ),
    },
    {
      color: "ink",
      keys: [{ t: 0.5, y: 140 }, { t: 1.0, y: 0 }], // early, so it is seen before the tile scrolls past (Mía)
      draw: () => (
        <g>
          {[70, 170, 270, 370, 470, 570, 670, 770, 870].map((x, i) => (
            <g key={x} transform={`translate(${x} ${560 - (i % 2) * 10}) scale(1.25)`}>
              <circle cx={0} cy={-58} r={16} />
              <path d="M-30,0 L-30,-18 Q-30,-38 -12,-40 L12,-40 Q30,-38 30,-18 L30,0 Z" />
            </g>
          ))}
        </g>
      ),
    },
    { color: "ink", keys: [{ t: 1.0, a: 0 }, { t: 1.3, a: 1 }], draw: () => label(40, 80, "21:00", 64) },
  ],
];


export function StepScene({ step, lang }: { step: SceneStep; lang: Locale }) {
  const box = useRef<HTMLDivElement>(null);
  const { time } = useSceneClock(sceneDurations[step], box, 0.1);
  const pieces = useMemo(() => scenes(sceneWords[lang])[step - 1], [lang, step]);
  return (
    <div ref={box}>
      <Stage pieces={pieces} time={time} bg={INK} label="" decorative negative />
    </div>
  );
}
