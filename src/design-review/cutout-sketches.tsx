"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

// Cut-paper motion sketches for the landing page (review round 2026-12-15-7). Storybook only.
//
// Mía's direction: old jazz two-colour illustration, big flat forms that slide in to reveal
// things, small figures moving through them, bits of stage life appearing and fading (the
// mid-century title-sequence language, in our own pink and ink, nothing copied).
// Our twist: forms have the lamps' rough print edge, and nothing fades: it dissolves into
// grain, like the beams. "On twos" holds each drawing for 2 frames (12 a second), the
// stutter of hand-made cut-out animation.
//
// Drawn in code to judge the motion; whatever is kept gets proper artwork before it ships.

export const PINK = "#e682b8";
export const INK = "#2b2929";
const DARK_HEADING = "Too many stages are dark";
const PROOF_HEADING = "From a free Thursday to showtime";
export const W = 960;
export const H = 540;

// ---------- the paper: rough edge + grain dissolve ----------

export function PaperFilter({ id, color, scale }: { id: string; color: string; scale: number }) {
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={-60} y={-60} width={W + 120} height={H + 300} colorInterpolationFilters="sRGB">
      {/* a slightly torn edge */}
      <feTurbulence type="fractalNoise" baseFrequency={0.06} numOctaves={2} seed={4} result="tear" />
      <feDisplacementMap in="SourceGraphic" in2="tear" scale={5} xChannelSelector="R" yChannelSelector="G" result="torn" />
      {/* print grain: solid when opaque, breaking into dots as it fades */}
      <feTurbulence type="fractalNoise" baseFrequency={0.45 / scale} numOctaves={2} seed={9} result="noise" />
      <feComposite in="torn" in2="noise" operator="arithmetic" k1={0} k2={1} k3={1} k4={-0.5} result="mix" />
      <feComponentTransfer in="mix" result="dots">
        <feFuncA type="discrete" tableValues="0 1" />
      </feComponentTransfer>
      <feFlood floodColor={color} />
      <feComposite in2="dots" operator="in" />
    </filter>
  );
}

export function useUnits() {
  const ref = useRef<SVGSVGElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.max(0.2, el.clientWidth / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, scale };
}

// ---------- the timeline ----------

type Key = { t: number; x?: number; y?: number; s?: number; r?: number; a?: number };
export type Piece = { color: "pink" | "ink"; at?: [number, number]; keys: Key[]; draw: (time: number) => ReactNode; clip?: [number, number, number, number] };

// Paper moves: a quick start, a dead stop, no bounce.
export const cut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

function sample(keys: Key[], time: number) {
  const out = { x: 0, y: 0, s: 1, r: 0, a: 1 };
  for (const prop of ["x", "y", "s", "r", "a"] as const) {
    const ks = keys.filter((k) => k[prop] !== undefined);
    if (!ks.length) continue;
    if (time <= ks[0].t) {
      out[prop] = ks[0][prop]!;
      continue;
    }
    let v = ks[ks.length - 1][prop]!;
    for (let i = 1; i < ks.length; i++) {
      if (time <= ks[i].t) {
        const p = (time - ks[i - 1].t) / (ks[i].t - ks[i - 1].t);
        v = ks[i - 1][prop]! + (ks[i][prop]! - ks[i - 1][prop]!) * cut(p);
        break;
      }
    }
    out[prop] = v;
  }
  return out;
}

export function useClock(duration: number) {
  const [time, setTime] = useState(0);
  const frame = useRef(0);
  const play = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(duration, (now - start) / 1000);
      setTime(t);
      if (t < duration) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [duration]);
  useEffect(() => {
    play();
    return () => cancelAnimationFrame(frame.current);
  }, [play]);
  return { time, play };
}

export function Stage({ pieces, time, onTwos, label, bg = INK, height = H, under, over }: { pieces: Piece[]; time: number; onTwos: boolean; label: string; bg?: string; height?: number; under?: ReactNode; over?: ReactNode }) {
  const { ref, scale } = useUnits();
  const fid = useId().replace(/:/g, "");
  const t = onTwos ? Math.floor(time * 12) / 12 : time;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${height}`} className="block w-full" style={{ background: bg }} role="img" aria-label={label}>
      <defs>
        <PaperFilter id={`${fid}-pink`} color={PINK} scale={scale} />
        <PaperFilter id={`${fid}-ink`} color={INK} scale={scale} />
      </defs>
      {under}
      {pieces.map((piece, i) => {
        const v = sample(piece.keys, t);
        if (v.a <= 0.01) return null;
        const [ox, oy] = piece.at ?? [0, 0];
        return (
          <g key={i} filter={`url(#${fid}-${piece.color})`} clipPath={piece.clip ? `url(#${fid}-clip-${i})` : undefined}>
            {piece.clip && (
              <clipPath id={`${fid}-clip-${i}`}>
                <rect x={piece.clip[0]} y={piece.clip[1]} width={piece.clip[2]} height={piece.clip[3]} />
              </clipPath>
            )}
            <g
              fill="#fff"
              style={{ opacity: v.a }}
              transform={`translate(${v.x} ${v.y}) translate(${ox} ${oy}) rotate(${v.r}) scale(${v.s}) translate(${-ox} ${-oy})`}
            >
              {piece.draw(t)}
            </g>
          </g>
        );
      })}
      {over}
    </svg>
  );
}

export function Replay({ play, children }: { play: () => void; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-sm">
      <Button size="sm" variant="outline" onClick={play}>
        <PlayIcon aria-hidden />
        Replay
      </Button>
      {children}
    </div>
  );
}

// ---------- shapes (flat, cut-out) ----------

export const label = (x: number, y: number, text: string, size = 30) => (
  <text x={x} y={y} style={{ font: `700 ${size}px var(--font-sans, sans-serif)`, letterSpacing: "-0.02em" }}>
    {text}
  </text>
);

export function DoubleBass() {
  return (
    <g transform="translate(140 300) rotate(-8)">
      <ellipse cx={0} cy={60} rx={70} ry={86} />
      <ellipse cx={0} cy={-40} rx={52} ry={62} />
      <rect x={-9} y={-250} width={18} height={220} />
      <path d="M-14,-262 Q0,-292 14,-262 Z" />
      <rect x={-3} y={146} width={6} height={30} />
    </g>
  );
}

export function Mic() {
  return (
    <g>
      <rect x={-5} y={-150} width={10} height={150} />
      <rect x={-12} y={-196} width={24} height={50} rx={12} transform="rotate(-14 0 -170)" />
      <ellipse cx={0} cy={0} rx={40} ry={9} />
    </g>
  );
}

// A walker carrying a guitar case: two poses, swapped every step.
export function Walker({ time }: { time: number }) {
  const pose = Math.floor(time * 4) % 2;
  const leg = pose ? 18 : -18;
  return (
    <g>
      <circle cx={0} cy={-150} r={17} />
      <path d="M-20,-128 L20,-128 L24,-60 L-24,-60 Z" />
      <rect x={-8} y={-64} width={12} height={66} transform={`rotate(${leg} -2 -64)`} />
      <rect x={-4} y={-64} width={12} height={66} transform={`rotate(${-leg} 2 -64)`} />
      <rect x={20} y={-96} width={26} height={74} rx={8} transform="rotate(-6 33 -60)" />
    </g>
  );
}

export const Setlist = () => (
  <g transform="rotate(-6 0 0)">
    <rect x={-48} y={-66} width={96} height={132} />
  </g>
);
export const Drum = () => (
  <g>
    <circle cx={0} cy={0} r={62} />
    <rect x={-80} y={-8} width={160} height={16} transform="rotate(-24)" />
  </g>
);
export const Ticket = () => (
  <path d="M-90,-34 L90,-34 L90,-10 A12,12 0 0 0 90,10 L90,34 L-90,34 L-90,10 A12,12 0 0 0 -90,-10 Z" />
);

// ---------- 1. Stage life: a title sequence for the dark stage ----------

// A night, in the order it happens: load-in, soundcheck, doors, showtime. Forms land on the
// beat (and a little behind it, swung); the artist walks in through them to the mic.
const NIGHT: Piece[] = [
  { color: "pink", keys: [{ t: 0, y: -H }, { t: 0.55, y: 0 }], draw: () => <rect x={0} y={0} width={280} height={H} /> },
  { color: "ink", keys: [{ t: 0.55, a: 0 }, { t: 0.95, a: 1 }], draw: () => <DoubleBass /> },
  { color: "pink", keys: [{ t: 0.8, x: 700 }, { t: 1.3, x: 0 }], draw: () => <rect x={280} y={290} width={680} height={190} /> },
  { color: "ink", keys: [{ t: 1.3, a: 0 }, { t: 1.6, a: 1 }], draw: () => <g transform="translate(470 470)"><Mic /></g> },
  { color: "ink", keys: [{ t: 1.5, x: 560 }, { t: 4.3, x: 0 }], draw: (time) => <g transform="translate(440 476)"><Walker time={time} /></g> },
  { color: "pink", at: [760, 150], keys: [{ t: 1.85, s: 0 }, { t: 2.25, s: 1 }], draw: () => <circle cx={760} cy={150} r={118} /> },
  { color: "ink", keys: [{ t: 2.25, a: 0 }, { t: 2.55, a: 1 }, { t: 3.35, a: 1 }, { t: 3.7, a: 0 }], draw: () => <g transform="translate(760 150)"><Setlist /></g> },
  { color: "ink", keys: [{ t: 3.7, a: 0 }, { t: 4.0, a: 1 }], draw: () => <g transform="translate(760 150)"><Drum /></g> },
  { color: "pink", at: [520, 70], keys: [{ t: 2.9, y: -160, r: -20 }, { t: 3.3, y: 0, r: -8 }, { t: 4.8, a: 1 }, { t: 5.2, a: 0 }], draw: () => <g transform="translate(520 70)"><Ticket /></g> },
  { color: "pink", keys: [{ t: 1.0, a: 0 }, { t: 1.25, a: 1 }, { t: 2.1, a: 1 }, { t: 2.4, a: 0 }], draw: () => label(312, 96, "load-in 17:30") },
  { color: "pink", keys: [{ t: 2.4, a: 0 }, { t: 2.65, a: 1 }, { t: 3.5, a: 1 }, { t: 3.8, a: 0 }], draw: () => label(312, 96, "soundcheck 18:00") },
  { color: "pink", keys: [{ t: 3.8, a: 0 }, { t: 4.05, a: 1 }, { t: 4.9, a: 1 }, { t: 5.2, a: 0 }], draw: () => label(312, 96, "doors 20:00") },
  { color: "pink", keys: [{ t: 5.2, a: 0 }, { t: 5.5, a: 1 }], draw: () => label(312, 96, "showtime 21:00", 40) },
];

export function StageLifeSequence({ onTwos }: { onTwos: boolean }) {
  const { time, play } = useClock(6);
  return (
    <div className="flex flex-col gap-sm">
      <Stage pieces={NIGHT} time={time} onTwos={onTwos} label="Sketch: stage life, a cut-paper sequence" />
      <Replay play={play} />
    </div>
  );
}

// ---------- 2. How blocks of text arrive on scroll ----------

export function TextArrival({ kind }: { kind: "fade" | "bar" | "grain" }) {
  const { time, play } = useClock(2);
  const heading = DARK_HEADING;
  const lead = ["People want to play. People want to listen."];
  const pieces: Piece[] =
    kind === "fade"
      ? // Now: each line rises 24 px and fades in, 0.6 s, 80 ms apart (rendered without grain below).
        []
      : kind === "bar"
        ? [
            { color: "pink", keys: [{ t: 0.45, a: 0 }, { t: 0.46, a: 1 }], draw: () => label(60, 220, heading, 56) },
            { color: "pink", keys: [{ t: 0.75, a: 0 }, { t: 0.76, a: 1 }], draw: () => <>{lead.map((l, i) => <g key={i}>{label(60, 300 + i * 40, l, 28)}</g>)}</> },
            // the bars: in from the left, out to the right, uncovering each line
            { color: "pink", keys: [{ t: 0, x: -900 }, { t: 0.45, x: 0 }, { t: 0.9, x: 900 }], draw: () => <rect x={40} y={168} width={820} height={70} /> },
            { color: "pink", keys: [{ t: 0.3, x: -900 }, { t: 0.75, x: 0 }, { t: 1.2, x: 900 }], draw: () => <rect x={40} y={272} width={620} height={84} /> },
          ]
        : [
            { color: "pink", keys: [{ t: 0, a: 0 }, { t: 0.6, a: 1 }], draw: () => label(60, 220, heading, 56) },
            { color: "pink", keys: [{ t: 0.25, a: 0 }, { t: 0.85, a: 1 }], draw: () => <>{lead.map((l, i) => <g key={i}>{label(60, 300 + i * 40, l, 28)}</g>)}</> },
          ];
  return (
    <div className="flex flex-col gap-sm">
      {kind === "fade" ? (
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ background: INK }} role="img" aria-label="Sketch: text fades up (now)">
          {[{ y: 220, size: 56, lines: [heading], d: 0 }, { y: 300, size: 28, lines: lead, d: 0.08 }].map((b, i) => {
            const p = Math.min(1, Math.max(0, (time - b.d) / 0.6));
            const e = 1 - Math.pow(1 - p, 3);
            return (
              <g key={i} fill={PINK} style={{ opacity: e }} transform={`translate(0 ${(1 - e) * 24})`}>
                {b.lines.map((l, j) => <g key={j}>{label(60, b.y + j * 40, l, b.size)}</g>)}
              </g>
            );
          })}
        </svg>
      ) : (
        <Stage pieces={pieces} time={time} onTwos={false} label={`Sketch: text arrives (${kind})`} />
      )}
      <Replay play={play} />
    </div>
  );
}

// ---------- 3. Between sections: a form carries you from ink to pink ----------

export function SectionChange({ kind }: { kind: "cut" | "spot" | "bars" }) {
  const { time, play } = useClock(2.2);
  const pieces: Piece[] =
    kind === "cut"
      ? [{ color: "pink", keys: [{ t: 0.99, a: 0 }, { t: 1, a: 1 }], draw: () => <rect x={0} y={0} width={W} height={H} /> }]
      : kind === "spot"
        ? [
            // a spotlight opens on the next section: the circle grows from a point on the stage
            { color: "pink", at: [480, 330], keys: [{ t: 0.2, s: 0 }, { t: 0.55, s: 0.18 }, { t: 0.75, s: 0.18 }, { t: 1.4, s: 1.4 }], draw: () => <circle cx={480} cy={330} r={620} /> },
            { color: "ink", keys: [{ t: 1.3, a: 0 }, { t: 1.7, a: 1 }], draw: () => label(70, 120, PROOF_HEADING, 50) },
          ]
        : [
            // curtain bars: five vertical strips drop in on a swung beat
            ...[0, 1, 2, 3, 4].map((i) => ({
              color: "pink" as const,
              keys: [{ t: 0.2 + i * 0.12 + (i % 2) * 0.05, y: -H }, { t: 0.6 + i * 0.12 + (i % 2) * 0.05, y: 0 }],
              draw: () => <rect x={i * 192} y={0} width={194} height={H} />,
            })),
            { color: "ink", keys: [{ t: 1.4, a: 0 }, { t: 1.8, a: 1 }], draw: () => label(70, 120, PROOF_HEADING, 50) },
          ];
  return (
    <div className="flex flex-col gap-sm">
      <Stage
        pieces={[{ color: "pink", keys: [{ t: 0, a: 1 }, { t: 0.4, a: 1 }, { t: 0.7, a: 0 }], draw: () => label(70, 460, DARK_HEADING, 40) }, ...pieces]}
        time={time}
        onTwos
        label={`Sketch: from the dark stage to the lights (${kind})`}
      />
      <Replay play={play} />
    </div>
  );
}
