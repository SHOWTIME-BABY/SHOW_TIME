"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { GrainFilter } from "./stage-sketches";
import { INK, PINK, PaperFilter, Replay, Stage, W, useClock, useUnits, type Piece } from "./cutout-sketches";
import type { Key } from "@/components/site/cutout/engine";
import { Guitar, GuitarGap, Head, Person, StageAmp, StageMic, Torso, player } from "@/components/site/cutout/figures";
import { sceneDurations, scenes, sceneWords } from "@/components/site/cutout/step-scenes";

// Round 9 sketches (15 Dec 2026), after Mía's round 8 notes. Storybook only, drawn in code.
//   - the four steps as one sequence: abstract forms, clearer instruments, a guitar gig bag,
//     the band revealed and then on stage;
//   - the amp: rings that break into dashes (no stray grain), and a form that shakes loose
//     and falls if you keep the sound going for 3 s;
//   - the closing: the dark stage's amp and mic, people seated at the tables, musicians who
//     arrive with their gig bags and take their places.

// ---------- 1. The four steps, one sequence ----------

export function StepSequence({ step }: { step: 1 | 2 | 3 | 4 }) {
  const { time, play } = useClock(sceneDurations[step]);
  return (
    <div className="flex flex-col gap-sm">
      <Stage pieces={scenes(sceneWords.en)[step - 1]} time={time} onTwos={false} bg={PINK} label={`Sketch: step ${step}`} />
      <Replay play={play} />
    </div>
  );
}

// All four together, as one decision.
export function FourSteps() {
  return (
    <div className="grid gap-md md:grid-cols-2">
      {([1, 2, 3, 4] as const).map((n) => (
        <div key={n} className="flex flex-col gap-xs">
          <span className="text-caption text-muted-foreground">{["1. The venue posts the night", "2. Artists see the stage first", "3. The booker chooses", "4. It’s showtime"][n - 1]}</span>
          <StepSequence step={n} />
        </div>
      ))}
    </div>
  );
}

// ---------- 2. The amp, v3 ----------

const AW = 960;
const AH = 540;
const AMP = { x: 600, floor: 470, k: 1.25 };
const SPEAKERS = [918, 1024].map((y) => [AMP.x, AMP.floor - (1080 - y) * AMP.k] as const);
const RING = 1300;
const HOLD_TO_DROP = 1500;
const FORM_PARTS = [
  { x: 60, y: 160, w: 300, h: 50 }, // email
  { x: 60, y: 224, w: 145, h: 44 }, // as a band
  { x: 215, y: 224, w: 145, h: 44 }, // solo
  { x: 60, y: 282, w: 300, h: 56, solid: true }, // the button
];
const FLOOR_Y = 520;

export function AmpV3() {
  const { ref, scale } = useUnits();
  const fid = useId().replace(/:/g, "");
  const [starts, setStarts] = useState<number[]>([]);
  const [now, setNow] = useState(0);
  const [joined, setJoined] = useState(false);
  const [holdFrom, setHoldFrom] = useState<number | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [stallAt, setStallAt] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  const hit = useCallback(() => {
    const t = performance.now();
    setStarts((list) => [...list.filter((s0) => t - s0 < RING + 400), t, t + 140, t + 280]);
  }, []);
  // held long enough after signing up: the form shakes loose and falls
  const holdRef = useRef<number | null>(null);
  useEffect(() => {
    let f = 0;
    const tick = (n: number) => {
      setNow(n);
      if (holdRef.current !== null && n - holdRef.current > HOLD_TO_DROP) {
        holdRef.current = null;
        setDropAt(n);
      }
      f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, []);

  const press = () => {
    // nothing to send yet: the amp coughs like a car that won't start, and no sound comes out
    if (!joined && !email.trim()) {
      setStallAt(performance.now());
      return;
    }
    hit();
    if (joined && dropAt === null) {
      const t = performance.now();
      setHoldFrom(t);
      holdRef.current = t;
    }
    else window.setTimeout(() => setJoined(true), 420);
    timer.current = window.setInterval(hit, 460);
  };
  const release = () => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
    setHoldFrom(null);
    holdRef.current = null;
  };
  useEffect(() => () => {
    if (timer.current !== null) window.clearInterval(timer.current);
  }, []);

  // the false start: three sputters, each a short shudder of the whole amp and a cone twitch
  const st = stallAt === null ? -1 : (now - stallAt) / 1000;
  const sputter = st >= 0 && st < 0.9 ? Math.max(0, ...[0, 0.3, 0.6].map((at) => (st >= at && st < at + 0.2 ? 1 - (st - at) / 0.2 : 0))) : 0;
  const stallX = sputter * 5 * Math.sin(now / 14);
  const stallY = sputter * 2 * Math.cos(now / 11);
  const stalled = st >= 0 && st < 2.2;
  const rings = starts.map((s0) => (now - s0) / RING).filter((r) => r >= 0 && r <= 1);
  const pump = Math.max(0, ...rings.map((r) => (r < 0.1 ? Math.sin((r / 0.1) * Math.PI) : 0))) + sputter * 0.6;
  const shake = holdFrom !== null && joined && dropAt === null ? Math.min(1, (now - holdFrom) / HOLD_TO_DROP) : 0;

  const part = (i: number) => {
    const p = FORM_PARTS[i];
    if (dropAt === null) {
      const j = shake * 4;
      return { dx: (Math.sin(now / 23 + i * 2) * j) | 0, dy: (Math.cos(now / 29 + i) * j) | 0, r: Math.sin(now / 41 + i) * shake * 2 };
    }
    const f = Math.max(0, (now - dropAt) / 1000 - i * 0.09);
    const fall = Math.min(FLOOR_Y - (p.y + p.h), 0.5 * 2400 * f * f);
    const landed = fall >= FLOOR_Y - (p.y + p.h);
    return { dx: f * 30 * (i % 2 ? 1 : -1), dy: fall, r: (landed ? 1 : Math.min(1, f * 2)) * (i % 2 ? 7 : -5) };
  };

  return (
    <div className="flex flex-col gap-sm">
      <svg ref={ref} viewBox={`0 0 ${AW} ${AH}`} className="block w-full" style={{ background: INK }} role="img" aria-label="Sketch: the amp answers a signup, v3">
        <defs>
          <PaperFilter id={`${fid}-pink`} color={PINK} scale={scale} />
        </defs>
        {/* Rings as in round 8: grain lines that thin and dissolve into sparser grain as they travel. */}
        <defs>
          <GrainFilter id={`${fid}-rings`} color={PINK} scale={scale} w={AW} h={AH} />
        </defs>
        <g filter={`url(#${fid}-rings)`} fill="none" stroke="#fff">
          {rings.map((r, i) =>
            SPEAKERS.map(([cx, cy], k) => (
              <circle key={`${i}-${k}`} cx={cx} cy={cy} r={70 + (1 - Math.pow(1 - r, 3)) * 360} strokeWidth={20 * (1 - r) + 3} style={{ opacity: Math.pow(1 - r, 1.8) * (r < 0.06 ? r / 0.06 : 1) }} />
            )),
          )}
        </g>
        <g transform={`translate(${stallX} ${stallY})`}>
          <g fill={INK}>
            <StageAmp {...AMP} />
          </g>
          <g filter={`url(#${fid}-pink)`} fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" style={{ opacity: 0.85 }}>
            <g transform={`translate(${AMP.x} ${AMP.floor}) scale(${1 - 0.03 * pump}) translate(${-AMP.x} ${-AMP.floor})`}>
              <StageAmp {...AMP} />
            </g>
          </g>
        </g>
        {/* The form (the waitlist's fields and button), which shakes loose if you hold on. */}
        <text x={60} y={128} fill={PINK} style={{ font: "700 30px var(--font-sans, sans-serif)" }}>
          {joined ? "You’re on the list." : stalled ? "Your email first, then we play." : "One email, your spot saved."}
        </text>
        {FORM_PARTS.map((p, i) => {
          const m = part(i);
          return (
            <g key={i} transform={`translate(${m.dx} ${m.dy}) rotate(${m.r} ${p.x + p.w / 2} ${p.y + p.h / 2})`}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={p.solid ? PINK : "none"} stroke={PINK} strokeWidth={i === 0 && stalled ? 6 : 3} />
              {i === 0 && (
                <text x={p.x + 16} y={p.y + p.h / 2 + 7} fill={PINK} style={{ font: "400 19px var(--font-sans, sans-serif)", opacity: email ? 1 : 0.5 }}>
                  {email || "you@example.com"}
                </text>
              )}
              {p.solid && (
                <text x={p.x + p.w / 2} y={p.y + p.h / 2 + 7} textAnchor="middle" fill={INK} style={{ font: "700 20px var(--font-sans, sans-serif)" }}>
                  {joined ? "Saved ✓" : "Save my spot →"}
                </text>
              )}
            </g>
          );
        })}
        {dropAt !== null && now - dropAt > 900 && (
          <text x={60} y={128 + 40} fill={PINK} style={{ font: "400 20px var(--font-sans, sans-serif)" }}>
            Easy, it’s only the waitlist.
          </text>
        )}
      </svg>
      <div className="flex flex-wrap items-center gap-sm">
        <label className="flex items-center gap-xs text-caption text-muted-foreground">
          Email
          <input
            className="h-8 w-48 rounded-sm border border-border bg-transparent px-2 text-body text-foreground"
            placeholder="leave empty to try the false start"
            value={email}
            disabled={joined}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <Button size="sm" onPointerDown={press} onPointerUp={release} onPointerLeave={release} onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && press()} onKeyUp={release}>
          {joined ? "Play it again" : "Join the waitlist"}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setJoined(false);
            setDropAt(null);
            setStarts([]);
            setStallAt(null);
            setEmail("");
          }}
        >
          Reset
        </Button>
        <span className="text-caption text-muted-foreground">
          {joined ? (dropAt ? "Reset to try again." : "Press to replay. Hold 1.5 s and the form shakes loose.") : "Press it, like signing up."}
        </span>
      </div>
    </div>
  );
}

// ---------- 3. The closing, v2 ----------

const CH = 720;
const FLOOR = 590;
const TABLE_TOP = FLOOR - 52;
const S = 0.62; // people's scale here

const tableShape = (x: number) => (
  <g>
    <rect x={x - 50} y={TABLE_TOP} width={100} height={9} />
    <rect x={x - 4} y={TABLE_TOP + 9} width={8} height={43} />
    <rect x={x - 22} y={FLOOR - 4} width={44} height={4} />
  </g>
);

// Walks in from fromX to toX, then sits (head and shoulders just above the table) or stands.
function guest(fromX: number, toX: number, at: number, walk: number, pose: "sit" | "stand"): Piece {
  return {
    color: "pink",
    keys: [{ t: at, x: fromX - toX, a: 0 }, { t: at + 0.15, a: 1 }, { t: at + walk, x: 0 }],
    draw: (time) => {
      const walking = time < at + walk;
      if (walking || pose === "stand") return <g transform={`translate(${toX} ${FLOOR}) scale(${S})`}><Person time={time} walking={walking} /></g>;
      // seated: the torso's bottom just behind the table top
      return (
        <g transform={`translate(${toX} ${TABLE_TOP + 8 + 60 * S}) scale(${S})`}>
          <Head />
          <Torso />
        </g>
      );
    },
  };
}

// A musician: walks in with the gig bag (pink on the dark room), then plays on the stage;
// once the stage light comes on, they turn to ink silhouettes inside the light.
const LIGHT_ON = 4.2;
function musician(fromX: number, toX: number, at: number, walk: number, bass: boolean): Piece[] {
  const before: Key[] = [{ t: at, x: fromX - toX, a: 0 }, { t: at + 0.15, a: 1 }, { t: at + walk, x: 0 }, { t: LIGHT_ON + 0.2, a: 1 }, { t: LIGHT_ON + 0.25, a: 0 }];
  const after: Key[] = [{ t: LIGHT_ON + 0.2, a: 0 }, { t: LIGHT_ON + 0.25, a: 1 }];
  const placed = `translate(${toX} ${FLOOR}) scale(${S})`;
  const playing = (time: number) => time >= at + walk;
  return [
    { color: "pink", keys: before, draw: (time) => <g transform={placed}>{playing(time) ? <Person /> : <Person time={time} walking bag />}</g> },
    { color: "ink", keys: before, draw: (time) => (playing(time) ? <g transform={placed}><GuitarGap bass={bass} /></g> : null) },
    { color: "pink", keys: before, draw: (time) => (playing(time) ? <g transform={placed}><Guitar bass={bass} /></g> : null) },
    ...player("ink", after, placed, bass),
  ];
}

export function ClosingV2() {
  const { time, play } = useClock(5.5);
  const pieces: Piece[] = [
    // the stage on the right: its floor, the amp and the mic as on the dark stage
    {
      color: "pink",
      keys: [{ t: 0, a: 0.8 }],
      draw: () => (
        <g fill="none" stroke="#fff" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
          <path d={`M690,${FLOOR} L950,${FLOOR}`} strokeWidth={4} />
          <StageAmp x={722} floor={FLOOR} k={0.42} />
          <StageMic x={900} floor={FLOOR} k={0.42} />
        </g>
      ),
    },
    // its light, once the band is in place
    { color: "pink", keys: [{ t: LIGHT_ON, a: 0 }, { t: LIGHT_ON + 0.3, a: 1 }], draw: () => <path d={`M770,380 L850,380 L950,${FLOOR} L690,${FLOOR} Z`} /> },
    // people first, then the tables in front of them
    guest(-80, 112, 0.6, 1.6, "sit"),
    guest(-80, 188, 1.0, 1.7, "sit"),
    guest(1040, 292, 0.9, 2.2, "sit"),
    guest(1040, 368, 1.4, 2.1, "sit"),
    guest(-80, 492, 1.8, 2.0, "sit"),
    guest(-80, 600, 2.4, 1.8, "stand"),
    ...[150, 330, 530].map((x, i) => ({ color: "pink" as const, keys: [{ t: 0.1 + i * 0.18, y: 40, a: 0 }, { t: 0.4 + i * 0.18, y: 0, a: 1 }], draw: () => tableShape(x) })),
    // the gear, in ink, once it sits in the light
    {
      color: "ink",
      keys: [{ t: LIGHT_ON + 0.2, a: 0 }, { t: LIGHT_ON + 0.3, a: 1 }],
      draw: () => (
        <g fill="none" stroke="#fff" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
          <StageAmp x={722} floor={FLOOR} k={0.42} />
          <StageMic x={900} floor={FLOOR} k={0.42} />
        </g>
      ),
    },
    // the band
    ...musician(1040, 790, 1.6, 2.0, true),
    ...musician(1040, 856, 2.1, 2.0, false),
  ];
  const over: ReactNode = (
    <>
      <text x={W / 2} y={128} textAnchor="middle" fill={PINK} style={{ font: "700 128px var(--font-sans, sans-serif)", letterSpacing: "-0.045em" }}>
        artist
      </text>
      <g style={{ font: "700 18px var(--font-sans, sans-serif)" }}>
        <rect x={250} y={300} width={190} height={52} fill={PINK} />
        <text x={345} y={332} textAnchor="middle" fill={INK}>I play</text>
        <text x={480} y={332} textAnchor="middle" fill={PINK} style={{ fontWeight: 400 }}>or</text>
        <rect x={520} y={300} width={190} height={52} fill="#f2c3dc" />
        <text x={615} y={332} textAnchor="middle" fill={INK}>I book</text>
      </g>
      <text x={W / 2} y={CH - 24} textAnchor="middle" fill={PINK} style={{ font: "700 128px var(--font-sans, sans-serif)", letterSpacing: "-0.045em" }}>
        or venue?
      </text>
    </>
  );
  return (
    <div className="flex flex-col gap-sm">
      <Stage pieces={pieces} time={time} onTwos={false} height={CH} over={over} label="Sketch: the closing, v2" />
      <Replay play={play} />
    </div>
  );
}

// ---------- 4. Text that arrives, from Mía's reference video ----------
// What the reference does: scene lines become parts of the letters; words write out a few
// letters at a time; stripes pass and leave the name behind; a moving name doubles like
// misregistered print. The letters stay solid (no grain), only the lines carry grain.

export type TitleForm = "rise" | "bars" | "drop" | "stripes" | "register";

const T_HEAD = "Too many stages are dark";
const T_LEAD = "People want to play. People want to listen.";
const TX = 70;
const TY = 200; // heading baseline
const TS = 80; // heading size
const LY = 290; // lead baseline
const TH = 400;
const LIGHT_PINK = "#f2c3dc";
const headFont = { font: `700 ${TS}px var(--font-sans, sans-serif)`, letterSpacing: "-0.035em" } as const;
const leadFont = { font: "400 30px var(--font-sans, sans-serif)" } as const;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// eases with a dead stop, and a 12 fps step for the writing, like hand-timed titles
const easeCut = (p: number) => (p < 0.5 ? 8 * p ** 4 : 1 - 8 * (1 - p) ** 4);
const onTwelves = (time: number) => Math.floor(time * 12) / 12;

// Measures each character's left edge once the font is in, so lines can land on the words.
function useCharXs() {
  const [xs, setXs] = useState<{ head: number[]; lead: number[] } | null>(null);
  const head = useRef<SVGTextElement | null>(null);
  const lead = useRef<SVGTextElement | null>(null);
  const measure = useCallback(() => {
    const read = (el: SVGTextElement | null) => {
      if (!el) return [];
      const n = el.getNumberOfChars();
      const a: number[] = [];
      for (let i = 0; i < n; i++) a.push(el.getStartPositionOfChar(i).x);
      a.push(el.getEndPositionOfChar(n - 1).x);
      return a;
    };
    setXs({ head: read(head.current), lead: read(lead.current) });
  }, []);
  const headRef = useCallback(
    (el: SVGTextElement | null) => {
      head.current = el;
      if (el) document.fonts.ready.then(measure);
    },
    [measure],
  );
  const leadRef = useCallback(
    (el: SVGTextElement | null) => {
      lead.current = el;
      if (el) document.fonts.ready.then(measure);
    },
    [measure],
  );
  return { xs, headRef, leadRef };
}

const wordStarts = (text: string) => [0, ...[...text].flatMap((c, i) => (c === " " ? [i + 1] : []))];

export function TitleArrival({ form }: { form: TitleForm }) {
  const { time, play } = useClock(2.8);
  const { ref, scale } = useUnits();
  const fid = useId().replace(/:/g, "");
  const { xs, headRef, leadRef } = useCharXs();
  const t = time;

  const head = xs?.head ?? [];
  const lead = xs?.lead ?? [];
  const headEnd = head.length ? head[head.length - 1] : TX + 1000;
  const leadEnd = lead.length ? lead[lead.length - 1] : TX + 700;
  const starts = wordStarts(T_HEAD);
  const ends = [...starts.slice(1).map((i) => i - 1), T_HEAD.length];
  const wx = (i: number) => head[starts[i]] ?? TX;
  const wEnd = (i: number) => head[ends[i]] ?? headEnd;

  // What part of the heading shows (clip rects), and the lines, per form.
  const clips: [number, number][] = []; // [x, width]
  const lines: ReactNode[] = [];
  const solid: ReactNode[] = []; // lines that become part of the letters: no grain
  let headX = 0;
  let ghost: number | null = null;

  if (form === "rise") {
    // A bar rises from the floor and stops as the stem of the T; the words write out from it.
    const stemX = head.length ? head[0] + (head[1] - head[0]) * 0.5 - 6 : TX + 20;
    const rise = easeCut(clamp01(t / 0.45));
    const top = TY - TS * 0.7;
    lines.push(<rect key="bar" x={stemX} y={TH - (TH - top) * rise} width={12} height={(TH - top) * rise} />);
    const w = clamp01(onTwelves(t - 0.5) / 0.85);
    clips.push([TX - 10, (headEnd - TX + 20) * w]);
    // the bar sinks back to the baseline once the heading is written, leaving the T
    if (t > 1.4) {
      const sink = easeCut(clamp01((t - 1.4) / 0.35));
      lines[0] = <rect key="bar" x={stemX} y={top} width={12} height={(TY - top) + (TH - TY) * (1 - sink)} />;
    }
  }

  if (form === "bars") {
    // The T's top bar slides in from the left; a line drops from the top and lands as the stem
    // of the d in "dark"; the heading writes out between them. The lines are solid, like the letters,
    // so they become part of them.
    const tL = head[0] ?? TX;
    const tR = head[1] ?? TX + TS * 0.6;
    const capTop = TY - TS * 0.7;
    const bar = TS * 0.135;
    // The writing runs left to right from 0.45 s for 0.8 s; each line lands exactly when the
    // writing reaches its letter, so line and letter appear together.
    const W0 = 0.45;
    const WD = 0.8;
    const span = headEnd - TX + 20;
    const reach = (x: number) => W0 + ((x - (TX - 10)) / span) * WD;
    const inn = easeCut(clamp01(t / W0));
    const right = tR - TS * 0.03 - (1 - inn) * (tR + 40);
    const left = Math.max(-20, tR - 700) + (tL + TS * 0.01 - Math.max(-20, tR - 700)) * easeCut(clamp01((t - W0) / 0.2));
    solid.push(<rect key="t" x={Math.min(left, right)} y={capTop} width={Math.max(0, right - left)} height={bar} fill={PINK} />);
    const d = T_HEAD.lastIndexOf("d");
    const dR = head[d + 1] ?? headEnd - 120;
    const stemW = TS * 0.135;
    const stemX = dR - TS * 0.04 - stemW;
    const land = reach(head[d] ?? stemX);
    const drop = easeCut(clamp01((t - (land - 0.3)) / 0.3));
    const lift = easeCut(clamp01((t - land) / 0.2));
    const ascTop = TY - TS * 0.74;
    solid.push(<rect key="d" x={stemX} y={ascTop * lift} width={stemW} height={Math.max(0, TY * drop - ascTop * lift)} fill={PINK} />);
    const w = clamp01(onTwelves(t - W0) / WD);
    clips.push([TX - 10, span * w]);
  }

  if (form === "drop") {
    // A line drops like a string at each word's start; the word writes out from it; the line goes back up.
    starts.forEach((_, i) => {
      const at = i * 0.22;
      const fall = easeCut(clamp01((t - at) / 0.3));
      const up = easeCut(clamp01((t - at - 0.75) / 0.3));
      const bottom = TY + 14;
      const y2 = bottom * fall;
      const y1 = bottom * up;
      if (fall > 0 && up < 1) lines.push(<rect key={i} x={wx(i) - 12} y={y1} width={5} height={Math.max(0, y2 - y1)} />);
      const w = clamp01(onTwelves(t - at - 0.3) / 0.3);
      clips.push([wx(i) - 8, (wEnd(i) - wx(i) + 16) * w]);
    });
  }

  if (form === "stripes") {
    // Vertical stripes cross the frame; the heading is left behind where they've passed.
    const sweep = easeCut(clamp01(t / 1.3));
    const lead0 = -360 + sweep * (1200 + 720);
    for (let k = 0; k < 9; k++) lines.push(<rect key={k} x={lead0 - k * 40} y={60} width={20} height={TH - 60} />);
    clips.push([0, Math.max(0, lead0 - 8 * 40)]);
  }

  if (form === "register") {
    // The heading slides in, its lighter double lagging behind, and they lock into register.
    const p = easeCut(clamp01(t / 0.7));
    const pg = easeCut(clamp01((t - 0.12) / 0.7));
    headX = (1 - p) * 420;
    ghost = (1 - pg) * 420;
    clips.push([0, W]);
  }

  // The lead line writes out after the heading, a few letters at a time.
  const leadAt = form === "drop" ? 1.55 : form === "stripes" ? 1.3 : form === "bars" ? 1.45 : 1.25;
  const lw = clamp01(onTwelves(t - leadAt) / 0.6);

  return (
    <div className="flex flex-col gap-sm">
      <svg ref={ref} viewBox={`0 0 ${W} ${TH}`} className="block w-full" style={{ background: INK }} role="img" aria-label={`Sketch: the heading arrives (${form})`}>
        <defs>
          <PaperFilter id={`${fid}-pink`} color={PINK} scale={scale} />
          <clipPath id={`${fid}-head`}>
            {clips.map(([x, w], i) => (
              <rect key={i} x={x} y={0} width={Math.max(0, w)} height={TH} />
            ))}
          </clipPath>
          <clipPath id={`${fid}-lead`}>
            <rect x={TX - 10} y={0} width={(leadEnd - TX + 20) * lw} height={TH} />
          </clipPath>
        </defs>
        {/* invisible copies, only to measure where each letter sits */}
        <text ref={headRef} x={TX} y={TY} style={headFont} fill="none" aria-hidden>
          {T_HEAD}
        </text>
        <text ref={leadRef} x={TX} y={LY} style={leadFont} fill="none" aria-hidden>
          {T_LEAD}
        </text>
        {ghost !== null && ghost > 0.5 && (
          <text x={TX + ghost} y={TY} style={headFont} fill={LIGHT_PINK} opacity={0.6}>
            {T_HEAD}
          </text>
        )}
        <g clipPath={`url(#${fid}-head)`}>
          <text x={TX + headX} y={TY} style={headFont} fill={PINK}>
            {T_HEAD}
          </text>
        </g>
        <g clipPath={`url(#${fid}-lead)`}>
          <text x={TX} y={LY} style={leadFont} fill={LIGHT_PINK}>
            {T_LEAD}
          </text>
        </g>
        <g filter={`url(#${fid}-pink)`} fill="#fff">
          {lines}
        </g>
        {solid}
      </svg>
      <Replay play={play} />
    </div>
  );
}
