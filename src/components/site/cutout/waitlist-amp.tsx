"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { INK, PaperFilter, PINK } from "./engine";
import { AMP_FRAME, DetailedAmp } from "./instruments";

// The amp that answers a signup (review rounds 2026-12-15-7 to 9): one big amp beside the
// waitlist form, the detailed amp of the stage (rounds 2026-12-16-1 to 6) with all its detail;
// its cones push out on each beat while it plays, and only then (Mía: the reward moment). On a signup, or when the visitor presses "Play it again", it sends out
// a burst of sound: flat, filled discs, one after another from each speaker, each a colour of a
// vintage jazz palette, growing until they cover the whole section; the last one is ink, so the
// section is back as it was (Mía, 16 Dec: solid, not outlines; this section may have colours).
// The section clips them, and its words sit above them.
// An empty or wrong email makes it false-start like a car: it shudders, no sound comes out.
// With reduced motion it stays still.

export type AmpHandle = { play: () => void; pulse: () => void; stall: () => void; stop: () => void };

// One press, one shape (Mía, 16 Dec: a whole burst on each press felt like something that happens
// after submitting, not something the button does): `pulse` sends out a single disc, the next
// colour of the palette each time, which covers the section and then fades back to ink. Held,
// the button sends one per beat.

const VW = 1000;
const VH = 1200;
// the amp as wide as the old drawing (593 units), standing on the floor at y 1080
const K = 593 / AMP_FRAME.body.width;
const AMP = { x: VW / 2, floor: 1080 };
const PLACE = { x: AMP.x - (AMP_FRAME.w / 2) * K, y: AMP.floor - AMP_FRAME.floor * K, width: AMP_FRAME.w * K, height: AMP_FRAME.h * K };
const SPEAKERS = AMP_FRAME.speakers.map((sp) => [AMP.x, PLACE.y + sp.cy * K] as const);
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
const PULSE_GROW = 1100;
const PULSE_FADE = 700;
const PULSE_LIFE = PULSE_GROW + PULSE_FADE;
const COLOURS = DISCS.length - 1; // all but the ink

// `grain` (review round 2026-12-16-1): the discs printed like the stage, each in its own ink.
export const WaitlistAmp = forwardRef<AmpHandle, { grain?: boolean | "fine" }>(function WaitlistAmp({ grain = false }, handle) {
  const fid = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const [scale, setScale] = useState(1);
  const [startList, setStarts] = useState<number[]>([]);
  const starts = useRef<number[]>([]);
  const stopRef = useRef(-Infinity);
  const [stallAt, setStallAt] = useState<number | null>(null);
  const [stopAt, setStopAt] = useState(-Infinity);
  const [pulses, setPulses] = useState<{ t: number; d: number }[]>([]);
  const nextColour = useRef(0);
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
      pulse: () => {
        if (still()) return;
        const t = performance.now();
        const d = nextColour.current;
        nextColour.current = (d + 1) % COLOURS;
        setPulses((list) => [...list.filter((p) => t - p.t < PULSE_LIFE), { t, d }]);
        run(PULSE_LIFE + 50);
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
  // the pulses still showing: how far along, and how solid (fading back to ink at the end, or
  // quickly once the button is let go)
  const live = pulses
    .map((p) => {
      const ms = now - p.t;
      const fade = ms < PULSE_GROW ? 1 : 1 - (ms - PULSE_GROW) / PULSE_FADE;
      const cut = stopAt > p.t ? 1 - (now - stopAt) / QUICK : 1;
      return { ...p, ms, alpha: Math.min(fade, cut) };
    })
    .filter(({ ms, alpha }) => ms >= 0 && alpha > 0)
    // a disc fully covered by a newer one that has grown over the section is dropped: held
    // fast, dozens would stack (each with its own grain)
    .filter((p, i, all) => !all.slice(i + 1).some((q) => q.ms >= PULSE_GROW * 0.7 && q.alpha >= 1));
  const pulseThump = Math.max(0, ...live.map(({ ms }) => (ms < 220 ? Math.sin((ms / 220) * Math.PI) : 0)));
  const pump = Math.max(pulseThump, ...bursts.filter(({ ms, cut }) => ms < cut).map(({ ms }) => thump(ms))) + sputter * 0.6;
  const dx = sputter * 10 * Math.sin(now / 14);
  const dy = sputter * 4 * Math.cos(now / 11);

  return (
    <svg ref={svg} aria-hidden viewBox={`0 0 ${VW} ${VH}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <defs>
        {grain === true && DISCS.map((c, d) => <PaperFilter key={d} id={`${fid}-disc${d}`} color={c} scale={scale} bleed={1} />)}
        {/* "fine": a frame around the section only (a frame round the whole huge disc made the
            browser print it coarse, like a mosaic), and a grain about a screen pixel */}
        {grain === "fine" &&
          DISCS.map((c, d) => (
            <filter key={d} id={`${fid}-disc${d}`} filterUnits="userSpaceOnUse" x={-2600} y={-2000} width={6200} height={5200} colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency={1.1 / scale} numOctaves={1} seed={d + 3} result="noise" />
              <feComposite in="SourceGraphic" in2="noise" operator="arithmetic" k1={0} k2={1} k3={1} k4={-0.5} result="mix" />
              <feComponentTransfer in="mix" result="dots">
                <feFuncA type="discrete" tableValues="0 1" />
              </feComponentTransfer>
              <feFlood floodColor={c} />
              <feComposite in2="dots" operator="in" />
            </filter>
          ))}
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
            if (grain) return <circle key={d} cx={MID[0]} cy={MID[1]} r={r} fill="#fff" fillOpacity={grain === "fine" ? 0.7 : 0.62} filter={`url(#${fid}-disc${d})`} />; // not quite solid: the grain shows through, like ink on paper
            return <circle key={d} cx={MID[0]} cy={MID[1]} r={r} fill={fill} />;
          })}
        </g>
      ))}
      {live.map(({ t, d, ms, alpha }) => {
        const u = Math.min(1, ms / PULSE_GROW);
        const r = 120 + (1 - Math.pow(1 - u, 3)) * REACH;
        return grain ? (
          <circle key={t} cx={MID[0]} cy={MID[1]} r={r} fill="#fff" fillOpacity={(grain === "fine" ? 0.7 : 0.62) * alpha} filter={`url(#${fid}-disc${d})`} />
        ) : (
          <circle key={t} cx={MID[0]} cy={MID[1]} r={r} fill={DISCS[d]} opacity={alpha} />
        );
      })}
      {/* the whole amp pumps and shakes as one, so no dark shape is left behind it; its cones
          push out on each beat */}
      <g transform={`translate(${dx} ${dy}) translate(${AMP.x} ${AMP.floor}) scale(${1 - 0.03 * pump}) translate(${-AMP.x} ${-AMP.floor})`}>
        <DetailedAmp place={PLACE} cone={pump} />
      </g>
    </svg>
  );
});
