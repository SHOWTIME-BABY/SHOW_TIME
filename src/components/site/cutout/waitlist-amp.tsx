"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { INK, PaperFilter, PINK } from "./engine";
import { StageAmp } from "./figures";

// The amp that answers a signup (review rounds 2026-12-15-7 to 9): one big amp beside the
// waitlist form, ink with a pink print outline, like the gear on the lit stage. On a signup, or when the visitor presses "Play it again", it sends out
// three rings of sound from each speaker; rings thin and dissolve into grain as they travel.
// An empty or wrong email makes it false-start like a car: it shudders, no sound comes out.
// With reduced motion it stays still.

export type AmpHandle = { play: () => void; stall: () => void };

const VW = 1000;
const VH = 1200;
const AMP = { x: VW / 2, floor: 1080, k: 2.85 };
const SPEAKERS = [918, 1024].map((y) => [AMP.x, AMP.floor - (1080 - y) * AMP.k] as const);
const RING = 1300;

export const WaitlistAmp = forwardRef<AmpHandle>(function WaitlistAmp(_, handle) {
  const fid = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const [scale, setScale] = useState(1);
  const [starts, setStarts] = useState<number[]>([]);
  const [stallAt, setStallAt] = useState<number | null>(null);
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
        setStarts((list) => [...list.filter((s0) => t - s0 < RING + 400), t, t + 140, t + 280]);
        run(RING + 400);
      },
      stall: () => {
        if (still()) return;
        setStallAt(performance.now());
        run(1000);
      },
    };
  }, [run]);

  const rings = starts.map((s0) => (now - s0) / RING).filter((r) => r >= 0 && r <= 1);
  // the false start: three sputters, each a short shudder and a cone twitch
  const st = stallAt === null ? -1 : (now - stallAt) / 1000;
  const sputter = st >= 0 && st < 0.9 ? Math.max(0, ...[0, 0.3, 0.6].map((at) => (st >= at && st < at + 0.2 ? 1 - (st - at) / 0.2 : 0))) : 0;
  const pump = Math.max(0, ...rings.map((r) => (r < 0.1 ? Math.sin((r / 0.1) * Math.PI) : 0))) + sputter * 0.6;
  const dx = sputter * 10 * Math.sin(now / 14);
  const dy = sputter * 4 * Math.cos(now / 11);

  return (
    <svg ref={svg} aria-hidden viewBox={`0 0 ${VW} ${VH}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <PaperFilter id={`${fid}-rings`} color={PINK} scale={scale} height={VH} />
        <PaperFilter id={`${fid}-line`} color={PINK} scale={scale} height={VH} />
      </defs>
      <g filter={`url(#${fid}-rings)`} fill="none" stroke="#fff">
        {rings.map((r, i) =>
          SPEAKERS.map(([cx, cy], k) => (
            <circle key={`${i}-${k}`} cx={cx} cy={cy} r={150 + (1 - Math.pow(1 - r, 3)) * 620} strokeWidth={36 * (1 - r) + 5} style={{ opacity: Math.pow(1 - r, 1.8) * (r < 0.06 ? r / 0.06 : 1) }} />
          )),
        )}
      </g>
      <g transform={`translate(${dx} ${dy})`}>
        <g fill={INK}>
          <StageAmp {...AMP} />
        </g>
        <g filter={`url(#${fid}-line)`} fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round">
          <g transform={`translate(${AMP.x} ${AMP.floor}) scale(${1 - 0.03 * pump}) translate(${-AMP.x} ${-AMP.floor})`}>
            <StageAmp {...AMP} />
          </g>
        </g>
      </g>
    </svg>
  );
});
