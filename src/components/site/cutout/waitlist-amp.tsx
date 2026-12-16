"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { INK, PaperFilter, PINK } from "./engine";
import { StageAmp } from "./figures";

// The amp that answers a signup (review rounds 2026-12-15-7 to 9): one big amp beside the
// waitlist form, ink with a pink print outline, like the gear on the lit stage. On a signup, or when the visitor presses "Play it again", it sends out
// a burst of sound: flat, filled discs, one after another from each speaker, each a colour of a
// vintage jazz palette, growing until they cover the whole section; the last one is ink, so the
// section is back as it was (Mía, 16 Dec: solid, not outlines; this section may have colours).
// The section clips them, and its words sit above them.
// An empty or wrong email makes it false-start like a car: it shudders, no sound comes out.
// With reduced motion it stays still.

export type AmpHandle = { play: () => void; stall: () => void; stop: () => void };

const VW = 1000;
const VH = 1200;
const AMP = { x: VW / 2, floor: 1080, k: 2.85 };
const SPEAKERS = [918, 1024].map((y) => [AMP.x, AMP.floor - (1080 - y) * AMP.k] as const);
// the burst's discs, in order (the last one ink); each starts at AT ms and
// takes GROW ms to cover the section
const DISCS = [PINK, "#e3a72f", "#2f7c78", "#d9652e", "#efe2c4", "#b8372f", INK];
// on a swing: the discs come long-short, long-short, like swung eighths (Mía, 16 Dec: slower,
// more rhythmic); the amp thumps on each one
const AT = DISCS.map((_, d) => Math.floor(d / 2) * 480 + (d % 2) * 320);
const MID = [AMP.x, (SPEAKERS[0][1] + SPEAKERS[1][1]) / 2] as const;
const GROW = 1700;
const INK_AT = AT[AT.length - 1];
const BURST = INK_AT + GROW;
// on stop, the discs not yet out stay in and the ink one closes over the rest this fast
const QUICK = 450;
const REACH = 3600; // user units: past the section's far corners at any width

export const WaitlistAmp = forwardRef<AmpHandle>(function WaitlistAmp(_, handle) {
  const fid = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const [scale, setScale] = useState(1);
  const [startList, setStarts] = useState<number[]>([]);
  const starts = useRef<number[]>([]);
  const stopRef = useRef(-Infinity);
  const [stallAt, setStallAt] = useState<number | null>(null);
  const [stopAt, setStopAt] = useState(-Infinity);
  const [now, setNow] = useState(0);
  const frame = useRef(0);
  const until = useRef(0);

  // Runs the clock only while something moves.
  const run = useCallback((ms: number) => {
    until.current = Math.max(until.current, performance.now() + ms);
    cancelAnimationFrame(frame.current);
    const tick = (n: number) => {
      setNow(n);
      if (n < until.current) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.max(0.2, el.clientWidth / VW)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useImperativeHandle(handle, () => {
    const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return {
      play: () => {
        if (still()) return;
        const t = performance.now();
        // while a burst is still pouring out its colours, a new one waits: stacked every beat,
        // only the first two colours ever showed (Mía, 16 Dec)
        if (starts.current.some((s0) => t - s0 < INK_AT && s0 > stopRef.current)) return;
        starts.current = [...starts.current.filter((s0) => t - s0 < BURST), t];
        setStarts(starts.current);
        run(BURST + 50);
      },
      stall: () => {
        if (still()) return;
        setStallAt(performance.now());
        run(1000);
      },
      // the visitor let go of "Play it again": the music stops within QUICK ms (Mía, 16 Dec)
      stop: () => {
        const t = performance.now();
        stopRef.current = t;
        setStopAt(t);
        run(QUICK + 50);
      },
    };
  }, [run]);

  // each live burst, as how far along it is in ms; a finished burst is gone (its ink disc covers all)
  // `cut`: how far along it was when stopped (Infinity if it plays out)
  const bursts = startList
    .map((s0) => ({ ms: now - s0, cut: stopAt > s0 ? stopAt - s0 : Infinity }))
    .filter(({ ms, cut }) => ms >= 0 && ms < Math.min(BURST, cut + QUICK));
  // the false start: three sputters, each a short shudder and a cone twitch
  const st = stallAt === null ? -1 : (now - stallAt) / 1000;
  const sputter = st >= 0 && st < 0.9 ? Math.max(0, ...[0, 0.3, 0.6].map((at) => (st >= at && st < at + 0.2 ? 1 - (st - at) / 0.2 : 0))) : 0;
  const thump = (ms: number) => Math.max(0, ...AT.slice(0, -1).map((a) => (ms >= a && ms < a + 220 ? Math.sin(((ms - a) / 220) * Math.PI) : 0)));
  const pump = Math.max(0, ...bursts.filter(({ ms, cut }) => ms < cut).map(({ ms }) => thump(ms))) + sputter * 0.6;
  const dx = sputter * 10 * Math.sin(now / 14);
  const dy = sputter * 4 * Math.cos(now / 11);

  return (
    <svg ref={svg} aria-hidden viewBox={`0 0 ${VW} ${VH}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <PaperFilter id={`${fid}-line`} color={PINK} scale={scale} height={VH} />
      </defs>
      {bursts.map(({ ms, cut }, i) => (
        <g key={i}>
          {DISCS.map((fill, d) => {
            const ink = d === DISCS.length - 1;
            if (!ink && AT[d] >= cut) return null; // not out yet when stopped
            const quick = ink && cut < INK_AT;
            const u = Math.min(1, Math.max(0, quick ? (ms - cut) / QUICK : (ms - AT[d]) / GROW));
            if (u <= 0) return null;
            const r = 120 + (1 - Math.pow(1 - u, 3)) * REACH;
            // one disc from the middle of the amp, between its two speakers: two overlapping
            // discs read as a blob, not a circle (Mía, 16 Dec)
            return <circle key={d} cx={MID[0]} cy={MID[1]} r={r} fill={fill} />;
          })}
        </g>
      ))}
      {/* the ink body pumps and shakes with its outline, so no dark shape is left behind it */}
      <g transform={`translate(${dx} ${dy}) translate(${AMP.x} ${AMP.floor}) scale(${1 - 0.03 * pump}) translate(${-AMP.x} ${-AMP.floor})`}>
        <g fill={INK}>
          <StageAmp {...AMP} />
        </g>
        <g filter={`url(#${fid}-line)`} fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round">
          <StageAmp {...AMP} />
        </g>
      </g>
    </svg>
  );
});
