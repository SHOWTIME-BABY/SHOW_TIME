"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

// Motion sketches for the landing page (review round 2026-12-15-7). Storybook only.
//
// They're drawn in code to judge the motion, not the art: every shape goes through
// a print-grain filter (two tones, hard dots, no blur or glow) so it reads like the
// lamps, and where the brand art exists (public/brand/splash/) it's used as is.
// Whatever is chosen gets proper artwork in the lamps' print style before it ships.
//
// Each sketch is driven by `p` (0 → 1): the slider stands in for scrolling, Play runs it.

const PINK = "#e682b8";
const INK = "#2b2929";

// ---------- shared pieces ----------

// Hard two-tone grain: the shape's alpha plus noise, cut at a threshold, filled with one ink.
// Lower alpha = sparser dots, so gradients and fades break up into grain like the beams.
export function GrainFilter({ id, color, scale, w, h }: { id: string; color: string; scale: number; w: number; h: number }) {
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={-40} y={-40} width={w + 80} height={h + 80} colorInterpolationFilters="sRGB">
      {/* ~2 px dots on screen, whatever size the sketch is shown at */}
      <feTurbulence type="fractalNoise" baseFrequency={0.42 / scale} numOctaves={2} seed={11} result="noise" />
      <feComposite in="SourceAlpha" in2="noise" operator="arithmetic" k1={0} k2={1} k3={1} k4={-0.72} result="mix" />
      <feComponentTransfer in="mix" result="dots">
        <feFuncA type="discrete" tableValues="0 1" />
      </feComponentTransfer>
      <feFlood floodColor={color} />
      <feComposite in2="dots" operator="in" />
    </filter>
  );
}

// Units per screen pixel of an SVG with a given viewBox width.
function useUnits(viewW: number) {
  const ref = useRef<SVGSVGElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.max(0.2, el.clientWidth / viewW)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewW]);
  return { ref, scale };
}

// The scroll stand-in: a slider and a Play button (Play runs 0 → 1 over `duration`).
function useProgress(duration: number, autoplay = true) {
  const [p, setP] = useState(autoplay ? 0 : 1);
  const frame = useRef(0);
  const play = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setP(t);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [duration]);
  useEffect(() => {
    if (autoplay) play();
    return () => cancelAnimationFrame(frame.current);
  }, [autoplay, play]);
  return { p, setP, play, stop: () => cancelAnimationFrame(frame.current) };
}

function Controls({ p, setP, play, stop, label }: { p: number; setP: (v: number) => void; play: () => void; stop: () => void; label: string }) {
  const id = useId();
  return (
    <div className="flex flex-wrap items-center gap-sm">
      <Button size="sm" variant="outline" onClick={play}>
        <PlayIcon aria-hidden />
        Play
      </Button>
      <label htmlFor={id} className="text-caption text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={1000}
        value={Math.round(p * 1000)}
        onChange={(e) => {
          stop();
          setP(Number(e.target.value) / 1000);
        }}
        className="min-w-0 flex-1 accent-current"
      />
    </div>
  );
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

// The intro's stutter (globals.css intro-lights), squeezed: on, off, on, then steady.
function stutter(t: number) {
  if (t <= 0) return 0;
  const keys: [number, number][] = [[0, 0], [0.12, 0.8], [0.2, 0], [0.34, 1], [0.42, 0.3], [0.52, 1], [1, 1]];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) return v0 + ((t - t0) / (t1 - t0)) * (v1 - v0);
  }
  return 1;
}

// A person from the shoulders up, standing (its base is the bottom edge).
function standing(x: number, y: number, s = 1) {
  return {
    body: `M${x - 44 * s},${y} L${x - 44 * s},${y - 30 * s} Q${x - 44 * s},${y - 64 * s} ${x - 16 * s},${y - 68 * s} L${x + 16 * s},${y - 68 * s} Q${x + 44 * s},${y - 64 * s} ${x + 44 * s},${y - 30 * s} L${x + 44 * s},${y} Z`,
    head: { cx: x, cy: y - 98 * s, r: 26 * s },
  };
}

// ---------- 1. The dark stage lights up (replaces the haze photo) ----------

const SW = 1200;
const SH = 1226;
const splash = (name: string) => `/brand/splash/${name}.png`;

// Gear on the stage floor (y 1080) and the front row, in the splash frame.
function StageGear({ stroke, fill }: { stroke?: string; fill?: string }) {
  const s = { stroke, fill: fill ?? "none", strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <g {...s}>
      {/* amp */}
      <rect x={196} y={828} width={208} height={252} rx={10} />
      <path d="M262,828 L262,806 L338,806 L338,828" fill="none" />
      <circle cx={300} cy={918} r={50} />
      <circle cx={300} cy={1024} r={42} />
      <circle cx={232} cy={852} r={6} />
      <circle cx={256} cy={852} r={6} />
      {/* cable to the mic */}
      <path d="M404,1060 C470,1075 520,1090 560,1078" fill="none" />
      {/* mic stand */}
      <path d="M600,1040 L600,770 M600,1040 L556,1080 M600,1040 L644,1080 M600,1040 L600,1080" fill="none" />
      <rect x={590} y={716} width={20} height={58} rx={10} transform="rotate(-18 600 745)" />
      {/* drums: bass drum, snare, tom, cymbal */}
      <circle cx={860} cy={990} r={88} />
      <circle cx={860} cy={990} r={30} />
      <ellipse cx={740} cy={936} rx={54} ry={16} />
      <path d="M740,952 L740,1080 M712,1080 L768,1080" fill="none" />
      <ellipse cx={872} cy={880} rx={46} ry={14} />
      <path d="M990,1080 L990,812 M930,822 L1050,800" fill="none" />
      {/* the stage's front edge */}
      <path d="M106,1080 L1100,1080" fill="none" />
    </g>
  );
}

function FrontRow() {
  const people = [180, 300, 430, 560, 690, 820, 950, 1070].map((x, i) => standing(x, 1226 + (i % 2) * 14, 1.15 + (i % 3) * 0.06));
  return (
    <g>
      {people.map((m, i) => (
        <g key={i}>
          <path d={m.body} />
          <circle {...m.head} />
        </g>
      ))}
    </g>
  );
}

export function StageLightsUp() {
  const { ref, scale } = useUnits(SW);
  const { p, setP, play, stop } = useProgress(3200);
  const fid = useId().replace(/:/g, "");
  const light = stutter(range(p, 0.35, 0.85));
  const crowd = easeOut(range(p, 0.55, 1));
  return (
    <div className="flex flex-col gap-sm">
      <svg ref={ref} viewBox={`106 218 994 1008`} className="block w-full" style={{ background: INK }} role="img" aria-label="Sketch: the dark stage lights up">
        <defs>
          <GrainFilter id={`${fid}-pink`} color={PINK} scale={scale} w={SW} h={SH} />
        </defs>
        {/* The beams (the brand's own stage art), on with the intro's stutter. */}
        <image href={splash("stage")} x={0} y={0} width={SW} height={SH} opacity={light} />
        {/* The gear: ink bodies that cut the light, pink outlines in grain, faint in the dark. */}
        <StageGear fill={INK} />
        <g filter={`url(#${fid}-pink)`} opacity={1}>
          <g style={{ opacity: 0.42 + 0.58 * light }}>
            <StageGear stroke="#fff" />
          </g>
        </g>
        {/* The room was there all along: the front row shows against the light, then steps in. */}
        <g fill={INK} transform={`translate(0 ${(1 - crowd) * 70})`}>
          <FrontRow />
        </g>
        <g filter={`url(#${fid}-pink)`} transform={`translate(0 ${(1 - crowd) * 70})`}>
          <g fill="none" stroke="#fff" strokeWidth={8} style={{ opacity: 0.25 + 0.5 * light * crowd }}>
            <FrontRow />
          </g>
        </g>
        {/* The splash's cans and yokes, off then on. */}
        <image href={splash("yoke-left")} width={SW} height={SH} />
        <image href={splash("yoke-right")} width={SW} height={SH} />
        <image href={splash("can-left-off")} width={SW} height={SH} />
        <image href={splash("can-right-off")} width={SW} height={SH} />
        <image href={splash("can-left-on")} width={SW} height={SH} opacity={light} />
        <image href={splash("can-right-on")} width={SW} height={SH} opacity={light} />
      </svg>
      <Controls p={p} setP={setP} play={play} stop={stop} label="Scroll" />
    </div>
  );
}

// ---------- 2. The amp answers a signup ----------

const AW = 960;
const AH = 540;

// The amp exactly as on the lit stage (1.B, StageGear), scaled into this frame.
const AMP_K = 1.25;
const ampAt = (x: number, y: number) => [480 + (x - 300) * AMP_K, 300 + (y - 954) * AMP_K] as const;
const SPEAKERS = [ampAt(300, 918), ampAt(300, 1024)];

function StageAmp({ pump }: { pump: number }) {
  const cone = 1 - 0.07 * pump;
  return (
    <g transform={`translate(${480 - 300 * AMP_K} ${300 - 954 * AMP_K}) scale(${AMP_K})`}>
      <rect x={196} y={828} width={208} height={252} rx={10} />
      <path d="M262,828 L262,806 L338,806 L338,828" fill="none" />
      <circle cx={232} cy={852} r={6} />
      <circle cx={256} cy={852} r={6} />
      {[[918, 50], [1024, 42]].map(([cy, r]) => (
        <circle key={cy} cx={300} cy={cy} r={r * cone} />
      ))}
    </g>
  );
}

// v2 (round 8): the 1.B amp; rings that thin out and break into grain before they vanish;
// the line changes once you're on the list; press again to replay, hold to keep it playing.
export function AmpAnswers() {
  const { ref, scale } = useUnits(AW);
  const fid = useId().replace(/:/g, "");
  const [starts, setStarts] = useState<number[]>([]);
  const [now, setNow] = useState(0);
  const [joined, setJoined] = useState(false);
  const holding = useRef<number | null>(null);
  const RING = 1300;

  // three rings per hit, 140 ms apart
  const hit = useCallback(() => {
    const t = performance.now();
    setStarts((list) => [...list.filter((s0) => t - s0 < RING + 400), t, t + 140, t + 280]);
  }, []);
  useEffect(() => {
    if (!starts.length) return;
    let f = 0;
    const tick = (n: number) => {
      setNow(n);
      if (holding.current !== null || starts.some((s0) => n - s0 < RING)) f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [starts]);
  const press = () => {
    hit();
    if (!joined) window.setTimeout(() => setJoined(true), 420);
    holding.current = window.setInterval(hit, 460);
  };
  const release = () => {
    if (holding.current !== null) window.clearInterval(holding.current);
    holding.current = null;
  };
  useEffect(() => release, []);

  const rings = starts.map((s0) => (now - s0) / RING).filter((r) => r >= 0 && r <= 1);
  const pump = Math.max(0, ...rings.map((r) => (r < 0.1 ? Math.sin((r / 0.1) * Math.PI) : 0)));
  return (
    <div className="flex flex-col gap-sm">
      <svg ref={ref} viewBox={`0 0 ${AW} ${AH}`} className="block w-full" style={{ background: INK }} role="img" aria-label="Sketch: the amp answers a signup">
        <defs>
          <GrainFilter id={`${fid}-pink`} color={PINK} scale={scale} w={AW} h={AH} />
        </defs>
        <g filter={`url(#${fid}-pink)`} fill="none" stroke="#fff">
          {rings.map((r, i) =>
            SPEAKERS.map(([cx, cy]) => (
              // loud at the cone, thinner and sparser as it travels, gone before it stops
              <circle key={`${i}-${cy}`} cx={cx} cy={cy} r={70 + easeOut(r) * 360} strokeWidth={20 * (1 - r) + 3} style={{ opacity: Math.pow(1 - r, 1.8) * (r < 0.06 ? r / 0.06 : 1) }} />
            )),
          )}
        </g>
        <g fill={INK}>
          <StageAmp pump={pump} />
        </g>
        <g filter={`url(#${fid}-pink)`} fill="none" stroke="#fff" strokeWidth={9 / AMP_K} strokeLinejoin="round">
          <StageAmp pump={pump} />
        </g>
        <text x={480} y={44} textAnchor="middle" fill={PINK} style={{ font: "700 30px var(--font-sans, sans-serif)" }}>
          {joined ? "You’re on the list." : "One email, your spot saved."}
        </text>
        <text x={480} y={526} textAnchor="middle" fill={PINK} style={{ font: "400 20px var(--font-sans, sans-serif)", opacity: joined ? 1 : 0, transition: "opacity 240ms ease-out" }}>
          We’ll write once, when Showtime opens.
        </text>
      </svg>
      <div className="flex flex-wrap items-center gap-sm">
        <Button size="sm" onPointerDown={press} onPointerUp={release} onPointerLeave={release} onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && press()} onKeyUp={release}>
          {joined ? "Play it again" : "Join the waitlist"}
        </Button>
        <span className="text-caption text-muted-foreground">{joined ? "Press to replay, hold to keep the sound coming." : "Press it, like signing up."}</span>
      </div>
    </div>
  );
}

// ---------- 3. The room fills, step by step ----------

const RW = 960;
const RH = 540;

type Room = "seated" | "standing";

function seated(x: number, y: number) {
  return {
    body: `M${x - 24},${y} L${x - 24},${y - 34} Q${x - 24},${y - 54} ${x - 6},${y - 56} L${x + 6},${y - 56} Q${x + 24},${y - 54} ${x + 24},${y - 34} L${x + 24},${y} Z`,
    head: { cx: x, cy: y - 74, r: 16 },
  };
}

// Who is in the room at each step (step 1 = nobody yet). Each person comes in on its own step.
const TABLES = [
  { x: 150, y: 430 }, { x: 390, y: 455 }, { x: 640, y: 440 }, { x: 860, y: 460 },
];
const SEATS = TABLES.flatMap((t, i) => [
  { x: t.x - 42, y: t.y, step: [2, 3, 3, 4][i] },
  { x: t.x + 42, y: t.y, step: [3, 2, 4, 4][i] },
]);
const CROWD = Array.from({ length: 14 }, (_, i) => ({
  x: 60 + i * 66 + (i % 2) * 14,
  y: 540 + (i % 3) * 10,
  s: 0.9 + ((i * 7) % 5) * 0.05,
  step: [2, 3, 4, 3, 2, 4, 3, 4, 2, 3, 4, 3, 4, 4][i],
}));

function RoomStage({ show, beams }: { show: number; beams: number }) {
  return (
    <g>
      {/* the low stage at the back, its gear, and on the last step the artist */}
      <rect x={300} y={250} width={360} height={30} />
      <rect x={330} y={188} width={54} height={62} rx={4} />
      <path d="M600,250 L600,170 M588,166 L612,158" stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
      <g style={{ opacity: show }} transform={`translate(0 ${(1 - show) * 10})`}>
        <circle cx={480} cy={140} r={17} />
        <path d="M456,250 L456,176 Q456,160 472,158 L488,158 Q504,160 504,176 L504,250 Z" />
        <path d="M440,214 L530,190 L540,198 L452,226 Z" />
      </g>
      {/* two small cans at the top, and their light on the stage (last step) */}
      <g style={{ opacity: beams }}>
        <path d="M260,40 L470,250 L380,250 Z M700,40 L490,250 L580,250 Z" opacity={0.55} />
      </g>
      <rect x={244} y={22} width={34} height={28} rx={4} transform="rotate(-40 261 36)" />
      <rect x={682} y={22} width={34} height={28} rx={4} transform="rotate(40 699 36)" />
    </g>
  );
}

export function RoomFills({ room }: { room: Room }) {
  const { ref, scale } = useUnits(RW);
  const { p, setP, play, stop } = useProgress(4800);
  const fid = useId().replace(/:/g, "");
  // Four steps along p; each newcomer arrives over 420 ms-ish (a quarter of a step), staggered.
  const stepAt = (n: number) => (n - 1) / 4 + 0.04;
  const arrive = (n: number, i: number) => easeOut(range(p, stepAt(n) + (i % 5) * 0.012, stepAt(n) + 0.09 + (i % 5) * 0.012));
  const step = Math.min(4, 1 + Math.floor(p * 4));
  const show = easeInOut(range(p, 0.79, 0.88));
  const beams = stutter(range(p, 0.8, 0.98));
  return (
    <div className="flex flex-col gap-sm">
      <svg ref={ref} viewBox={`0 0 ${RW} ${RH}`} className="block w-full" style={{ background: PINK }} role="img" aria-label={`Sketch: the room fills (${room})`}>
        <defs>
          <GrainFilter id={`${fid}-ink`} color={INK} scale={scale} w={RW} h={RH} />
        </defs>
        <g filter={`url(#${fid}-ink)`} fill="#fff">
          <RoomStage show={show} beams={beams} />
          {room === "seated" ? (
            <>
              {SEATS.map((s, i) => {
                const a = arrive(s.step, i);
                const m = seated(s.x, s.y);
                return (
                  <g key={i} style={{ opacity: a }} transform={`translate(0 ${(1 - a) * 16})`}>
                    <path d={m.body} />
                    <circle {...m.head} />
                  </g>
                );
              })}
              {TABLES.map((t) => (
                <g key={t.x}>
                  <rect x={t.x - 70} y={t.y} width={140} height={12} rx={3} />
                  <rect x={t.x - 5} y={t.y + 12} width={10} height={70} />
                  <rect x={t.x - 34} y={t.y + 78} width={68} height={8} rx={3} />
                  <rect x={t.x - 18} y={t.y - 26} width={12} height={26} rx={2} />
                </g>
              ))}
            </>
          ) : (
            CROWD.map((c, i) => {
              const a = arrive(c.step, i);
              const m = standing(c.x, c.y, c.s);
              return (
                <g key={i} style={{ opacity: a }} transform={`translate(0 ${(1 - a) * 22})`}>
                  <path d={m.body} />
                  <circle {...m.head} />
                </g>
              );
            })
          )}
        </g>
        <text x={24} y={44} fill={INK} style={{ font: "700 26px var(--font-sans, sans-serif)" }}>
          {["1. The venue posts the night", "2. Artists see the stage first", "3. The booker chooses", "4. It’s showtime"][step - 1]}
        </text>
      </svg>
      <Controls p={p} setP={setP} play={play} stop={stop} label="Steps" />
    </div>
  );
}

// ---------- 4. The closing: a crowd, or a stage, under the choice ----------

const CW = 960;
const CH = 600;

export function ClosingScene({ kind }: { kind: "crowd" | "stage" }) {
  const { ref, scale } = useUnits(CW);
  const { p, setP, play, stop } = useProgress(2600);
  const fid = useId().replace(/:/g, "");
  const rise = easeOut(range(p, 0.1, 0.75));
  const lit = stutter(range(p, 0.55, 1));
  // After it settles, the crowd moves a little, slowly (about 76 bpm), never with reduced motion.
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (kind !== "crowd" || p < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let f = 0;
    const start = performance.now();
    const tick = (n: number) => {
      setBeat((n - start) / 790);
      if (n - start < 9000) f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [kind, p]);
  const people = Array.from({ length: 13 }, (_, i) => ({ x: 20 + i * 76 + (i % 2) * 18, s: 1 + ((i * 5) % 4) * 0.08, phase: (i * 0.37) % 1 }));
  return (
    <div className="flex flex-col gap-sm">
      <svg ref={ref} viewBox={`0 0 ${CW} ${CH}`} className="block w-full" style={{ background: INK }} role="img" aria-label={`Sketch: the closing with a ${kind}`}>
        <defs>
          <GrainFilter id={`${fid}-pink`} color={PINK} scale={scale} w={CW} h={CH} />
        </defs>
        <text x={CW / 2} y={120} textAnchor="middle" fill={PINK} style={{ font: "700 128px var(--font-sans, sans-serif)", letterSpacing: "-0.045em" }}>
          artist
        </text>
        {kind === "stage" && (
          <g transform={`translate(0 ${(1 - rise) * 200})`}>
            {/* the stage's light: two beams onto the choice */}
            <g filter={`url(#${fid}-pink)`}>
              <defs>
                <linearGradient id={`${fid}-fall`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity={1} />
                  <stop offset="1" stopColor="#fff" stopOpacity={0.35} />
                </linearGradient>
              </defs>
              <path d="M150,150 L520,330 L400,380 Z M810,150 L440,330 L560,380 Z" fill={`url(#${fid}-fall)`} style={{ opacity: lit * 0.9 }} />
              <path d="M90,392 L870,392 L870,404 L90,404 Z" fill="#fff" />
            </g>
            <rect x={90} y={404} width={780} height={60} fill={INK} />
            <g filter={`url(#${fid}-pink)`} stroke="#fff" strokeWidth={6} fill="none">
              <path d="M90,404 L90,464 M870,404 L870,464" />
            </g>
          </g>
        )}
        {/* the choice, as on the page */}
        <g style={{ font: "700 18px var(--font-sans, sans-serif)" }}>
          <rect x={250} y={300} width={190} height={52} fill={PINK} />
          <text x={345} y={332} textAnchor="middle" fill={INK}>
            I play
          </text>
          <text x={480} y={332} textAnchor="middle" fill={PINK} style={{ fontWeight: 400 }}>
            or
          </text>
          <rect x={520} y={300} width={190} height={52} fill="#f2c3dc" />
          <text x={615} y={332} textAnchor="middle" fill={INK}>
            I book
          </text>
        </g>
        {kind === "crowd" && (
          <g transform={`translate(0 ${(1 - rise) * 160})`}>
            <defs>
              <linearGradient id={`${fid}-crowd`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0.6" stopColor="#fff" stopOpacity={1} />
                <stop offset="1" stopColor="#fff" stopOpacity={0.2} />
              </linearGradient>
            </defs>
            {/* ink figures, cut out by pink outlines in grain, behind the last line */}
            {(["fill", "line"] as const).map((layer) => (
              <g
                key={layer}
                filter={layer === "line" ? `url(#${fid}-pink)` : undefined}
                fill={layer === "fill" ? INK : "none"}
                stroke={layer === "line" ? `url(#${fid}-crowd)` : undefined}
                strokeWidth={7}
                strokeLinejoin="round"
              >
                {people.map((m, i) => {
                  const bob = Math.max(0, Math.sin((beat + m.phase) * Math.PI * 2)) * 5;
                  const s = standing(m.x, 640 - bob, m.s * 1.5);
                  return (
                    <g key={i}>
                      {i % 4 === 1 && <path d={`M${m.x + 34},${520 - bob} L${m.x + 58},${430 - bob * 2} L${m.x + 72},${436 - bob * 2} L${m.x + 50},${526 - bob}`} />}
                      <path d={s.body} />
                      <circle {...s.head} />
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
        )}
        <text x={CW / 2} y={CH - 24} textAnchor="middle" fill={PINK} style={{ font: "700 128px var(--font-sans, sans-serif)", letterSpacing: "-0.045em" }}>
          or venue?
        </text>
      </svg>
      <Controls p={p} setP={setP} play={play} stop={stop} label="Scroll" />
    </div>
  );
}
