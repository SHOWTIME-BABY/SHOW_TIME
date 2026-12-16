"use client";

import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { INK, PINK, type Key, type Piece } from "./engine";
import { TEAL_PLATE, archtop, jaguar, kit } from "./instruments";
import { Print } from "./print";

// The site's people and the instruments they hold (review round 2026-12-16-12, "complex"): flat
// figures, front on; seated guests side on. In the dark they print pink; in the light they are
// ink with a pink edge on the side the light comes from, their instruments the detailed print
// with the teal plate off register. Units: feet at y 0, about 170 tall.

// The grain of the print scales with the drawing on screen, as on the stage.
export function useFreq(ref: RefObject<SVGSVGElement | null>, w: number) {
  const [freq, setFreq] = useState(0.6);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setFreq(0.42 / Math.max(0.2, el.getBoundingClientRect().width / w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, w]);
  return freq;
}


// The print grain, pink: the shapes drawn in white through it come out as grainy pink.
export function Grain({ id, freq }: { id: string; freq: number }) {
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={-200} y={-200} width={1600} height={1700} colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={11} result="noise" />
      <feComposite in="SourceAlpha" in2="noise" operator="arithmetic" k1={0} k2={1} k3={1} k4={-0.72} result="mix" />
      <feComponentTransfer in="mix" result="dots"><feFuncA type="discrete" tableValues="0 1" /></feComponentTransfer>
      <feFlood floodColor={PINK} />
      <feComposite in2="dots" operator="in" />
    </filter>
  );
}

// In the dark, pink; in the light, ink with a pink edge towards the light (dx: its side and width).
export function Lit({ lit, fid, dx = 5, children }: { lit: boolean; fid: string; dx?: number; children: ReactNode }) {
  if (!lit) return <g filter={`url(#${fid})`} fill="#fff">{children}</g>;
  return (
    <>
      <g filter={`url(#${fid})`} fill="#fff" transform={`translate(${dx} 0)`}>{children}</g>
      <g fill={INK}>{children}</g>
    </>
  );
}

export type Hair = "plain" | "bun" | "curly" | "cap" | "long" | "beanie" | "pony";
export function Flat({ hair = "plain", dress = false, stride = 0 }: { hair?: Hair; dress?: boolean; stride?: number }) {
  return (
    <>
      {hair === "long" && <path d="M-15,-153 C-17,-176 17,-176 15,-153 L17,-124 L-17,-124 Z" />}
      <ellipse cx={0} cy={-151} rx={13.5} ry={16} />
      {hair === "bun" && <circle cx={2} cy={-170} r={6.5} />}
      {hair === "curly" && [170, 200, 230, 260, 290, 320, 350].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 13} cy={-153 + Math.sin((a * Math.PI) / 180) * 15} r={7} />)}
      {hair === "cap" && (
        <>
          <path d="M-14,-154 C-14,-171 14,-171 14,-154 Z" />
          <rect x={6} y={-158} width={16} height={4} rx={2} />
        </>
      )}
      {hair === "beanie" && (
        <>
          <path d="M-14.5,-153 C-14.5,-172 14.5,-172 14.5,-153 Z" />
          <circle cx={0} cy={-168} r={4} />
        </>
      )}
      {/* a ponytail swinging out to one side */}
      {hair === "pony" && <path d="M4,-166 C18,-168 26,-154 25,-132 C24,-124 18,-125 18,-131 C18,-146 14,-155 2,-158 Z" />}
      <rect x={-6} y={-139} width={12} height={12} />
      {/* shoulders down to the waist */}
      <path d="M-31,-103 C-31,-121 -20,-128 -8,-129 L8,-129 C20,-128 31,-121 31,-103 L22,-86 L-22,-86 Z" />
      {dress ? (
        <>
          {/* a dress flaring to the knee, the legs below */}
          <path d="M-22,-88 L22,-88 L34,-34 L-34,-34 Z" />
          <rect x={-15} y={-36} width={11} height={36} transform={`rotate(${stride} -9 -36)`} />
          <rect x={4} y={-36} width={11} height={36} transform={`rotate(${-stride} 9 -36)`} />
        </>
      ) : (
        <>
          {/* trousers: the hips, then two legs */}
          <path d="M-22,-88 L22,-88 L24,-62 L-24,-62 Z" />
          <rect x={-22} y={-64} width={16} height={64} transform={`rotate(${stride} -14 -64)`} />
          <rect x={6} y={-64} width={16} height={64} transform={`rotate(${-stride} 14 -64)`} />
        </>
      )}
    </>
  );
}

// The drummer's arms, resting: down from the shoulders to the hands at the waist, the sticks
// low over the drums (round 12: they looked handless, then too busy).
export const Sticks = () => (
  <>
    <path d="M20,-124 C28,-126 34,-120 34,-112 L41,-76 L31,-74 L24,-104 Z" />
    <circle cx={36} cy={-72} r={6} />
    <path d="M35,-75 L64,-60 L62,-56 L33,-71 Z" />
    <path d="M-20,-124 C-28,-126 -34,-120 -34,-112 L-41,-76 L-31,-74 L-24,-104 Z" />
    <circle cx={-36} cy={-72} r={6} />
    <path d="M-35,-75 L-64,-60 L-62,-56 L-33,-71 Z" />
  </>
);

export type Plate = { color: string; dx: number; dy: number } | undefined;
export const teal = (scale: number, turn = 0): Plate => {
  const a = (-turn * Math.PI) / 180;
  const [dx, dy] = [4 / scale, 3.2 / scale];
  return { color: TEAL_PLATE.color, dx: dx * Math.cos(a) - dy * Math.sin(a), dy: dx * Math.sin(a) + dy * Math.cos(a) };
};
const K_ARCH = 0.32;
export const heldArchtop = (plate?: (scale: number, turn: number) => Plate) => (body: (p: ReactNode) => ReactNode) =>
  body(
    <g transform={`translate(-4 -82) rotate(68) translate(${-205 * K_ARCH} ${-335 * K_ARCH})`}>
      <Print {...archtop} plate={plate?.(1, 68)} place={{ x: 0, y: 0, width: 400 * K_ARCH, height: 440 * K_ARCH }} />
    </g>,
  );
const K_JAG = 0.108;
export const heldJaguar = (plate?: (scale: number, turn: number) => Plate) => (body: (p: ReactNode) => ReactNode) =>
  body(
    <g transform={`translate(-2 -82) rotate(62) translate(${-368 * K_JAG} ${-1000 * K_JAG})`}>
      <Print {...jaguar} plate={plate?.(1, 62)} place={{ x: 0, y: 0, width: 736 * K_JAG, height: 1308 * K_JAG }} />
    </g>,
  );
// Seated, side on, facing right (the stage): feet at 0, the chair under them, in the Flat person's
// units. The hair turns with the head (the bun at the back).
export function Seated({ hair, part = "all" }: { hair: Hair; part?: "all" | "chair" | "person" }) {
  const chair = (
    <>
      {/* the chair built like the tables, as thick as them at this scale (Mía, round 12): an upright
          back, a flat seat, one straight leg, a foot */}
      <rect x={-38} y={-118} width={14} height={78} />
      <rect x={-38} y={-54} width={52} height={14} />
      <rect x={-19} y={-40} width={13} height={36} />
      <rect x={-40} y={-6} width={56} height={6} />
    </>
  );
  if (part === "chair") return chair;
  return (
    <>
      {part === "all" && chair}
      {/* the person against the chair's back, one soft shape from the shoulder to the knee, the
          shin, the shoe */}
      <path d="M-24,-48 L-24,-108 C-24,-120 -12,-127 0,-127 C10,-127 17,-118 15,-100 L13,-74 C24,-74 34,-72 36,-62 C38,-54 32,-48 24,-48 Z" />
      <path d="M22,-56 C27,-58 33,-55 33,-50 L31,-6 L19,-6 L18,-50 C18,-53 19,-55 22,-56 Z" />
      <path d="M17,-8 C17,-11 20,-12 24,-12 C33,-12 42,-9 42,-4 C42,-1 40,0 37,0 L19,0 C17,0 17,-2 17,-8 Z" />
      <rect x={-6} y={-136} width={11} height={14} rx={3} />
      {/* the head, its hair */}
      <ellipse cx={0} cy={-150} rx={14} ry={16} />
      {hair === "bun" && <circle cx={-15} cy={-156} r={6.5} />}
      {hair === "long" && <path d="M-12,-164 C-6,-170 8,-168 10,-160 L-4,-158 L-8,-122 L-20,-124 Z" />}
      {hair === "curly" && [150, 180, 210, 240, 270, 300].map((a) => <circle key={a} cx={-2 + Math.cos((a * Math.PI) / 180) * 13} cy={-152 + Math.sin((a * Math.PI) / 180) * 14} r={7} />)}
      {/* the cap's crown on the head, its peak to the front (it floated like an antenna) */}
      {hair === "cap" && (
        <>
          <path d="M-14,-152 C-14,-170 14,-170 14,-152 Z" />
          <rect x={8} y={-157} width={16} height={4} rx={2} />
        </>
      )}
      {hair === "beanie" && (
        <>
          <path d="M-15,-152 C-15,-172 15,-172 15,-152 Z" />
          <circle cx={-3} cy={-168} r={4} />
        </>
      )}
    </>
  );
}

// ——— the band as pieces of a cut-paper scene (engine.tsx): the flat body, painted by the scene,
// and the instrument in its detailed print as it is. `k`: the scale in the transform `at`.
const K_KIT = 44 / 94;
const KIT_PLACE = { x: -262 * K_KIT, y: -46 - 330 * K_KIT, width: 520 * K_KIT, height: 440 * K_KIT };
export function player(color: "pink" | "ink", keys: Key[], at: string, k: number, hair: Hair, dress: boolean, h: typeof heldJaguar): Piece[] {
  return [
    { color, keys, draw: () => <g transform={at}><Flat hair={hair} dress={dress} /></g> },
    { color, crisp: true, keys, draw: () => <g transform={at}>{h((s, turn) => teal(k * s, turn))((p) => p)}</g> },
  ];
}
export function drummer(color: "pink" | "ink", keys: Key[], at: string, k: number): Piece[] {
  return [
    { color, keys, draw: () => <g transform={at}><g transform="translate(0 -30)"><Flat hair="bun" /><Sticks /></g></g> },
    { color, crisp: true, keys, draw: () => <g transform={at}><Print {...kit} plate={teal(k)} place={KIT_PLACE} /></g> },
  ];
}

// The triangle player: an arm raised from the shoulder, the triangle hanging from the hand.
export const TriangleArm = () => (
  <>
    <path d="M20,-126 C27,-130 33,-127 35,-121 L58,-182 L49,-186 Z" />
    <circle cx={54} cy={-187} r={6.5} />
    <rect x={53} y={-186} width={2.5} height={10} />
    <path d="M54,-177 L76,-139 L32,-139 Z M54,-167 L41,-145 L67,-145 Z" fillRule="evenodd" />
  </>
);
