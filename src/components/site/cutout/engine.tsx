"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";

// The cut-paper scenes on the landing pages (review rounds 2026-12-15-7 to 9): old jazz
// two-colour illustration, big flat forms that slide in to reveal things, small figures moving
// through them. Each piece has the lamps' rough print edge, and nothing fades: it dissolves
// into grain, like the beams. Each scene plays once, when it comes into view; with reduced
// motion it shows its last frame.

export const PINK = "#e682b8";
export const INK = "#2b2929";
export const W = 960;
export const H = 540;

// ---------- the paper: rough edge + grain dissolve ----------

// `bleed`: how far past the drawing the paper may print (for a scene shown with room around it)
export function PaperFilter({ id, color, scale, height = H, bleed = 0 }: { id: string; color: string; scale: number; height?: number; bleed?: number }) {
  return (
    // With `bleed`, the paper follows each piece instead of the drawing's frame, so it prints past
    // the frame's edges as far as the piece goes. Safari draws nothing at all for a filter whose
    // area on screen is too large, so a frame-wide area grown by the bleed left the film blank there.
    <filter
      id={id}
      colorInterpolationFilters="sRGB"
      {...(bleed
        ? { filterUnits: "objectBoundingBox", x: "-25%", y: "-25%", width: "150%", height: "150%" }
        : { filterUnits: "userSpaceOnUse", x: -60, y: -60, width: W + 120, height: height + 300 })}
    >
      {/* a slightly torn edge */}
      {/* short, shallow waves (Mía, round 10: the long deep waves read as wobbly, not as paper) */}
      <feTurbulence type="fractalNoise" baseFrequency={0.16} numOctaves={2} seed={4} result="tear" />
      <feDisplacementMap in="SourceGraphic" in2="tear" scale={2.5} xChannelSelector="R" yChannelSelector="G" result="torn" />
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

// The drawing's scale on screen, so the grain stays the same size at any width.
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

export type Key = { t: number; x?: number; y?: number; s?: number; r?: number; a?: number };
export type Color = "pink" | "ink";
// `crisp`: drawn flat in its colour, without the paper filter (text, and artwork that has its own grain).
export type Piece = { color: Color; at?: [number, number]; keys: Key[]; draw: (time: number) => ReactNode; clip?: [number, number, number, number]; crisp?: boolean };
export const other = (c: Color): Color => (c === "pink" ? "ink" : "pink");

// Paper moves: a quick start, a dead stop, no bounce.
export const cut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

export function sample(keys: Key[], time: number) {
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

// Plays from 0 to `duration` seconds. `play` restarts it.
export function useClock(duration: number, autoplay = true) {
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
  const end = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setTime(duration);
  }, [duration]);
  useEffect(() => {
    if (autoplay) play();
    return () => cancelAnimationFrame(frame.current);
  }, [play, autoplay]);
  return { time, play, end };
}

// On the page: wait at the first frame, play once when `start` of the scene is in view (40% by
// default; the step tiles start sooner, Mía: on a phone they played too late to be seen).
// With reduced motion, show the last frame straight away.
export function useSceneClock(duration: number, target: RefObject<Element | null>, start = 0.4) {
  const clock = useClock(duration, false);
  const { play, end } = clock;
  useEffect(() => {
    const el = target.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      end();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          play();
          io.disconnect();
        }
      },
      { threshold: start },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, play, end, start]);
  return clock;
}

export function Stage({ pieces, time, onTwos = false, label, bg = INK, height = H, under, over, decorative = false, negative = false, bleed = 0, className = "block w-full" }: {
  pieces: Piece[];
  time: number;
  onTwos?: boolean;
  label: string;
  bg?: string;
  height?: number;
  under?: ReactNode;
  over?: ReactNode;
  decorative?: boolean;
  // print in negative: every pink piece in ink and every ink piece in pink
  negative?: boolean;
  // let the paper print past the drawing's edges (with an overflow-visible class)
  bleed?: number;
  className?: string;
}) {
  const { ref, scale } = useUnits();
  const fid = useId().replace(/:/g, "");
  const t = onTwos ? Math.floor(time * 12) / 12 : time;
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${height}`}
      className={className}
      style={{ background: bg }}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
    >
      <defs>
        <PaperFilter id={`${fid}-pink`} color={PINK} scale={scale} height={height} bleed={bleed} />
        <PaperFilter id={`${fid}-ink`} color={INK} scale={scale} height={height} bleed={bleed} />
      </defs>
      {under}
      {pieces.map((piece, i) => {
        const v = sample(piece.keys, t);
        if (v.a <= 0.01) return null;
        const [ox, oy] = piece.at ?? [0, 0];
        return (
          <g key={i} filter={piece.crisp ? undefined : `url(#${fid}-${negative ? other(piece.color) : piece.color})`} clipPath={piece.clip ? `url(#${fid}-clip-${i})` : undefined}>
            {piece.clip && (
              <clipPath id={`${fid}-clip-${i}`}>
                <rect x={piece.clip[0]} y={piece.clip[1]} width={piece.clip[2]} height={piece.clip[3]} />
              </clipPath>
            )}
            <g
              fill={piece.crisp ? ((negative ? other(piece.color) : piece.color) === "pink" ? PINK : INK) : "#fff"}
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

export const label = (x: number, y: number, text: string, size = 30) => (
  <text x={x} y={y} style={{ font: `700 ${size}px var(--font-sans, sans-serif)`, letterSpacing: "-0.02em" }}>
    {text}
  </text>
);
