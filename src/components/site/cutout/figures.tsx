"use client";

import { type Color, type Key, type Piece, other } from "./engine";

// The cut-paper people, instruments and stage gear shared by the scenes. Feet at y 0, people
// about 170 tall. Drawn in white: the paper filter gives each piece its pink or ink.


export const Head = () => <circle cx={0} cy={-150} r={17} />;
export const Torso = () => <path d="M-20,-128 L20,-128 L24,-60 L-24,-60 Z" />;
export function Legs({ time, walking }: { time: number; walking: boolean }) {
  const leg = walking ? (Math.floor(time * 4) % 2 ? 18 : -18) : 6;
  return (
    <>
      <rect x={-8} y={-64} width={12} height={66} transform={`rotate(${leg} -2 -64)`} />
      <rect x={-4} y={-64} width={12} height={66} transform={`rotate(${-leg} 2 -64)`} />
    </>
  );
}
// A guitar gig bag on the back: the neck above the shoulder, the body beside the torso.
export const GigBag = () => (
  <g transform="rotate(-10 -30 -100)">
    <rect x={-36} y={-206} width={11} height={110} rx={4} />
    <rect x={-40} y={-214} width={19} height={16} rx={4} />
    <ellipse cx={-31} cy={-104} rx={17} ry={20} />
    <ellipse cx={-31} cy={-70} rx={22} ry={26} />
  </g>
);
// A triangle held up in the raised hand by its string loop, the beater in the other hand
// (Mía, round 10: it has to be really in the hand, not floating beside the head).
export const TriangleHeld = () => (
  <g>
    <path d="M14,-122 L46,-168" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    <circle cx={48} cy={-171} r={7} />
    <path d="M48,-171 L48,-158" stroke="#fff" strokeWidth={3} />
    <path d="M48,-156 L31,-124 L65,-124 Z" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    <path d="M-14,-122 L-36,-92" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    <path d="M-38,-92 L-56,-116" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
  </g>
);

// A guitar or bass played across the body.
export function Guitar({ bass = false }: { bass?: boolean }) {
  return (
    <g transform="translate(-4 -80) rotate(-26)">
      <ellipse cx={-14} cy={0} rx={25} ry={20} />
      <ellipse cx={10} cy={-2} rx={19} ry={16} />
      <rect x={20} y={-5} width={bass ? 104 : 82} height={9} />
      <rect x={bass ? 120 : 98} y={-9} width={16} height={16} rx={3} />
    </g>
  );
}
export const GuitarGap = ({ bass = false }: { bass?: boolean }) => (
  <g fill="none" stroke="#fff" strokeWidth={8}>
    <Guitar bass={bass} />
  </g>
);

// The dress widens from the waist down to the knees.
export const Dress = () => <path d="M-20,-128 L20,-128 L22,-96 L40,-34 L-40,-34 L-22,-96 Z" />;

export function Person({ time = 0, walking = false, bag = false, dress = false }: { time?: number; walking?: boolean; bag?: boolean; dress?: boolean }) {
  return (
    <>
      {bag && <GigBag />}
      <Head />
      {dress ? <Dress /> : <Torso />}
      <Legs time={time} walking={walking} />
    </>
  );
}

// A player: the person, a gap the colour of the ground around the instrument, then the instrument.
export function player(color: Color, keys: Key[], at: string, bass = false, dress = false): Piece[] {
  return [
    { color, keys, draw: () => <g transform={at}><Person dress={dress} /></g> },
    { color: other(color), keys, draw: () => <g transform={at}><GuitarGap bass={bass} /></g> },
    { color, keys, draw: () => <g transform={at}><Guitar bass={bass} /></g> },
  ];
}

export function drummer(color: Color, keys: Key[], at: string): Piece[] {
  const kit = (
    <>
      {/* kick */}
      <circle cx={0} cy={-46} r={44} />
      {/* hi-hat: two cymbals on a stand */}
      <ellipse cx={-62} cy={-98} rx={30} ry={7} />
      <ellipse cx={-62} cy={-88} rx={30} ry={6} />
      <rect x={-64} y={-98} width={5} height={98} />
      {/* snare, low on its stand (Mía: the tall thing on the right read as neither) */}
      <rect x={42} y={-74} width={48} height={20} />
      <ellipse cx={66} cy={-74} rx={24} ry={6} />
      <rect x={64} y={-54} width={5} height={30} />
      <path d="M66,-28 L48,0 L54,0 L66,-18 L78,0 L84,0 Z" />
    </>
  );
  return [
    { color, keys, draw: () => <g transform={at}><g transform="translate(0 -30)"><Head /><Torso /></g></g> },
    { color: other(color), keys, draw: () => <g transform={at}><g fill="none" stroke="#fff" strokeWidth={8}>{kit}</g></g> },
    { color, keys, draw: () => <g transform={at}>{kit}</g> },
  ];
}

// The dark stage's gear (stage-scene.tsx), placed by its floor point.

// The amp as on the page (its 1200-frame geometry), feet at (x, floor), scaled by k.
export const StageAmp = ({ x, floor, k }: { x: number; floor: number; k: number }) => (
  <g transform={`translate(${x - 300 * k} ${floor - 1080 * k}) scale(${k})`}>
    <rect x={196} y={828} width={208} height={252} rx={10} />
    <path d="M262,828 L262,806 L338,806 L338,828" />
    <circle cx={300} cy={918} r={50} />
    <circle cx={300} cy={1024} r={42} />
    <circle cx={232} cy={852} r={6} />
    <circle cx={256} cy={852} r={6} />
  </g>
);
export const StageMic = ({ x, floor, k }: { x: number; floor: number; k: number }) => (
  <g transform={`translate(${x - 600 * k} ${floor - 1080 * k}) scale(${k})`}>
    <path d="M600,1040 L600,770 M600,1040 L556,1080 M600,1040 L644,1080 M600,1040 L600,1080" />
    <rect x={590} y={716} width={20} height={58} rx={10} transform="rotate(-18 600 745)" />
  </g>
);
