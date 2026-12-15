"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IntroTrace } from "@/components/site/intro-trace";
import { LEFT, NAME_TOP, RIGHT, type Side } from "@/components/site/hero-lights";
import { beamHalves, downTilt } from "@/components/site/light-beams";

// A small replay of the desktop hero intro, for review rounds only (Storybook). It uses the
// real lamp art, geometry and timings from hero-lights.tsx, light-beams.ts and globals.css,
// in a 1440 × 900 frame that scales with its panel, and varies one thing at a time:
//   - flood: how the pink hero takes over from the dark stage at the end;
//   - beamGap: the beams blinking off for 0.13 s after the flood (what production does now);
//   - traceScale: how long the opening lines of light take (0.65 is the site since round 5);
//   - cansIn: how the cans appear as the lines of light fade (round 6);
//   - closeUp: zoom on the left lamp, to judge small details.
// It doesn't replace the site's intro: whatever is chosen is built in globals.css and the hero.

export type Flood = "fade" | "iris" | "cones" | "cut";
export type CansIn = "fade" | "crossfade" | "develop" | "wipe";

const FRAME_W = 1440;
const FRAME_H = 900;
const PAD = 24; // the hero's side padding at 1440
const LIGHTS_TOP = 221; // where the lamps' frame sits in this 1440 × 900 hero
const NAME_Y = LIGHTS_TOP + NAME_TOP;
const NAME_SIZE = 1392 * 0.2235; // hero.tsx: (100vw - 48px) × 0.2235

const u = (n: number) => `calc(var(--ru) * ${n})`;
const src = (name: string) => `/brand/intro/${name}.png`;
const INK = "var(--st-color-brand-ink)";
const PAPER = "var(--st-color-brand-paper)";
const NAME_GRADIENT = `linear-gradient(90deg, ${INK} 7%, rgb(233 130 185 / 0.9) 50%, ${INK} 94%)`;

// globals.css @keyframes intro-lights: on with a stutter, hold, off, dark, on again.
const FLICKER: Keyframe[] = [
  [0, 0], [0.04, 0.8], [0.07, 0], [0.12, 1], [0.15, 0.35], [0.18, 1], [0.5, 1], [0.52, 0],
  [0.55, 0.6], [0.57, 0], [0.8, 0], [0.83, 0.9], [0.85, 0.2], [0.88, 1], [1, 1],
].map(([offset, opacity]) => ({ offset, opacity }));

function timeline(traceScale: number) {
  const k = traceScale;
  const shift = 1275 * k; // globals.css --intro-shift
  return {
    traceDelay: 127.5 * k,
    traceDur: 1105 * k,
    traceOutAt: 1147.5 * k,
    traceOutDur: 510 * k,
    shift,
    tiltAt: shift + 425,
    lightsAt: shift + 1360,
    floodAt: shift + 3306.5,
  };
}

// Zoom on the left lamp, centred in the frame.
const CLOSE_X = ((PAD + 203) / FRAME_W) * 100;
const CLOSE_Y = ((LIGHTS_TOP + 90) / FRAME_H) * 100;
const closeUpStyle = { transformOrigin: `${CLOSE_X}% ${CLOSE_Y}%`, transform: `translate(${50 - CLOSE_X}%, ${50 - CLOSE_Y}%) scale(2.6)` };

// Where each lens is (the middle of its rim), in frame units: the cones start there.
function lensCentre(side: Side, name: "left" | "right"): [number, number] {
  const [a, b] = beamHalves(name, side, 0.5);
  const x = (a.box[0] + a.origin[0] + b.box[0] + b.origin[0]) / 2;
  const y = (a.box[1] + a.origin[1] + b.box[1] + b.origin[1]) / 2;
  return [PAD + x, LIGHTS_TOP + y];
}

// A cone of light from the lens, `half` degrees either side of where the lamp points.
function cone(side: Side, name: "left" | "right", half: number) {
  const [ax, ay] = lensCentre(side, name);
  const pts: string[] = [`${((ax / FRAME_W) * 100).toFixed(2)}% ${((ay / FRAME_H) * 100).toFixed(2)}%`];
  for (let i = 0; i <= 8; i++) {
    const deg = side.aimDeg - half + (2 * half * i) / 8;
    const r = (deg * Math.PI) / 180;
    const x = ax + Math.cos(r) * 5000;
    const y = ay + Math.sin(r) * 5000;
    pts.push(`${((x / FRAME_W) * 100).toFixed(1)}% ${((y / FRAME_H) * 100).toFixed(1)}%`);
  }
  return `polygon(${pts.join(", ")})`;
}

export function IntroReplay({
  flood = "fade",
  beamGap = false,
  traceScale = 1,
  cansIn = "fade",
  closeUp = false,
}: {
  flood?: Flood;
  beamGap?: boolean;
  traceScale?: number;
  cansIn?: CansIn;
  closeUp?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const running = useRef<Animation[]>([]);
  const [slow, setSlow] = useState(false);

  const play = useCallback(() => {
    const el = root.current;
    if (!el) return;
    running.current.forEach((a) => a.cancel());
    const t = timeline(traceScale);
    const all: Animation[] = [];
    const q = (sel: string) => Array.from(el.querySelectorAll<HTMLElement | SVGElement>(sel));
    const run = (node: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) => all.push(node.animate(frames, { fill: "both", ...opts }));

    // 0. Lines of light trace the lamps, then flare and fade (intro-trace.tsx).
    const traceEase = "cubic-bezier(0.55, 0.1, 0.35, 1)";
    q(".intro-trail").forEach((p) => run(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: t.traceDelay, duration: t.traceDur, easing: traceEase }));
    q(".intro-head").forEach((p) =>
      run(
        p,
        [
          { strokeDashoffset: 0.07, opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.08 },
          { opacity: 1, offset: 0.9 },
          { strokeDashoffset: -0.93, opacity: 0, offset: 1 },
        ],
        { delay: t.traceDelay, duration: t.traceDur, easing: traceEase },
      ),
    );
    q("[data-r=trace]").forEach((n) =>
      run(
        n,
        [
          { opacity: 1, filter: "brightness(1)", offset: 0 },
          { opacity: 1, filter: "brightness(1.8)", offset: 0.25 },
          { opacity: 0, filter: "brightness(1)", offset: 1 },
        ],
        { delay: t.traceOutAt, duration: t.traceOutDur, easing: "ease-out" },
      ),
    );
    // 1–2. The cans appear pointing down, tilt in, light up and flicker.
    q("[data-r=stage-lamps]").forEach((n) => run(n, [{ opacity: 0 }, { opacity: 1 }], { delay: t.shift, duration: 340, easing: "ease-out" }));
    // How the cans (and yokes) come in. All but "fade" start while the lines of light are
    // still there and finish before the cans start to turn (tiltAt), so the lines hand over to them.
    const handOver = t.traceOutAt - 110; // a little before the lines start to fade
    const cans = q("[data-r=stage-cans]");
    if (cansIn === "fade") {
      cans.forEach((n) => run(n, [{ opacity: 0 }, { opacity: 1 }], { delay: t.shift, duration: 340, easing: "ease-out" }));
    } else if (cansIn === "crossfade") {
      cans.forEach((n) => run(n, [{ opacity: 0 }, { opacity: 1 }], { delay: handOver, duration: t.tiltAt - 60 - handOver, easing: "cubic-bezier(0.45, 0, 0.55, 1)" }));
    } else if (cansIn === "develop") {
      const ru = el.clientWidth / FRAME_W; // the frame's unit, in px (filters can't animate calc())
      cans.forEach((n) =>
        run(
          n,
          [
            { opacity: 0, filter: `blur(${(10 * ru).toFixed(2)}px) brightness(1.6)` },
            { opacity: 0.6, filter: `blur(${(4 * ru).toFixed(2)}px) brightness(1.3)`, offset: 0.45 },
            { opacity: 1, filter: "blur(0px) brightness(1)" },
          ],
          { delay: handOver, duration: t.tiltAt - 60 - handOver, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        ),
      );
    } else {
      cans.forEach((n) =>
        // The cans fill the top 30% of the lamps' frame: the wipe runs over that, top to bottom.
        run(n, [{ opacity: 1, clipPath: "inset(0 0 100% 0)" }, { opacity: 1, clipPath: "inset(0 0 70% 0)", offset: 0.999 }, { opacity: 1, clipPath: "inset(0 0 0% 0)" }], {
          delay: handOver,
          duration: t.tiltAt - 60 - handOver,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        }),
      );
    }
    q("[data-r=stage-swing]").forEach((n) =>
      run(n, [{ rotate: `${n.dataset.tilt}deg` }, { rotate: "0deg" }], { delay: t.tiltAt, duration: 935, easing: "cubic-bezier(0.65, 0, 0.25, 1.12)" }),
    );
    q("[data-r=flicker]").forEach((n) => run(n, FLICKER, { delay: t.lightsAt, duration: 2210, easing: "linear" }));

    // 3. The pink hero takes over.
    const finals = q("[data-r=final]");
    if (flood === "fade") {
      finals.forEach((n) => run(n, [{ opacity: 0 }, { opacity: 1 }], { delay: t.floodAt, duration: 298, easing: "ease-out" }));
    } else if (flood === "cut") {
      finals.forEach((n) => run(n, [{ opacity: 0 }, { opacity: 1 }], { delay: t.floodAt, duration: 1, easing: "step-end" }));
    } else if (flood === "iris") {
      const [cx, cy] = [(693 + PAD) / FRAME_W, (582 + LIGHTS_TOP) / FRAME_H].map((v) => `${(v * 100).toFixed(1)}%`);
      finals.forEach((n) =>
        run(n, [{ clipPath: `circle(0% at ${cx} ${cy})` }, { clipPath: `circle(150% at ${cx} ${cy})` }], {
          delay: t.floodAt,
          duration: 560,
          easing: "cubic-bezier(0.32, 0.72, 0, 1)",
        }),
      );
    } else {
      // Each beam widens until its light covers the stage: the cone starts as the beam itself.
      finals.forEach((n) => {
        const side = n.dataset.side === "right" ? RIGHT : LEFT;
        const name = n.dataset.side === "right" ? "right" : "left";
        const frames: Keyframe[] = [];
        for (let i = 0; i <= 24; i++) {
          const p = i / 24;
          const eased = 0.5 - Math.cos(Math.PI * p) / 2; // slow start, so the cones still read as the beams
          frames.push({ offset: p, clipPath: cone(side, name, i === 0 ? 0 : 14 + (165 - 14) * eased) });
        }
        run(n, frames, { delay: t.floodAt, duration: 800, easing: "linear" });
      });
    }
    // The beams after the flood. Production: they drop out for ~0.13 s, then snap back.
    if (beamGap) {
      q("[data-r=final-beams]").forEach((n) =>
        run(n, [{ opacity: 0 }, { opacity: 0, offset: 0.999 }, { opacity: 0.75 }], { duration: t.floodAt + 298 + 135, easing: "linear" }),
      );
    }
    all.forEach((a) => (a.playbackRate = slow ? 0.35 : 1));
    running.current = all;
  }, [flood, beamGap, traceScale, cansIn, slow]);

  useEffect(() => {
    play();
    const list = running;
    return () => list.current.forEach((a) => a.cancel());
  }, [play]);

  const finalCopies = flood === "cones" ? (["left", "right"] as const) : ([undefined] as const);

  return (
    <div className="flex flex-col gap-sm">
      <div
        ref={root}
        aria-hidden
        className="relative w-full overflow-hidden font-sans"
        style={{ aspectRatio: `${FRAME_W} / ${FRAME_H}`, containerType: "inline-size", ["--ru" as string]: `calc(100cqw / ${FRAME_W})`, background: INK }}
      >
        <div className="absolute inset-0" style={closeUp ? closeUpStyle : undefined}>
          <StageScene />
          {finalCopies.map((side) => (
            <div key={side ?? "one"} data-r="final" data-side={side} className="absolute inset-0" style={{ opacity: flood === "fade" || flood === "cut" ? 0 : 1 }}>
              <FinalScene />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-xs">
        <Button size="sm" variant="outline" onClick={play}>
          <PlayIcon aria-hidden />
          Replay
        </Button>
        <Button size="sm" variant="ghost" aria-pressed={slow} onClick={() => setSlow((s) => !s)}>
          {slow ? "Normal speed" : "Slow motion"}
        </Button>
      </div>
    </div>
  );
}

function Lamps({ part, stage }: { part: "beam" | "can"; stage: boolean }) {
  return (
    <>
      {([["left", LEFT], ["right", RIGHT]] as const).map(([name, side]) => (
        <div
          key={name}
          data-r={stage ? "stage-swing" : undefined}
          data-tilt={downTilt(name, side, 0.5).toFixed(2)}
          className="absolute inset-0"
          style={{ transformOrigin: `${u(side.knob[0])} ${u(side.knob[1])}` }}
        >
          {part === "beam" ? (
            beamHalves(name, side, 0.5).map((half, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- decorative layers, as in hero-lights.tsx
              <img
                key={i}
                data-r={stage ? "flicker" : undefined}
                alt=""
                src={src(half.src)}
                className="absolute max-w-none"
                style={{
                  left: u(half.box[0]),
                  top: u(half.box[1]),
                  width: u(half.box[2]),
                  height: u(half.box[3]),
                  transform: half.transform,
                  transformOrigin: `${u(half.origin[0])} ${u(half.origin[1])}`,
                }}
              />
            ))
          ) : (
            <div
              className="absolute"
              style={{
                left: u(side.can[0]),
                top: u(side.can[1]),
                width: u(side.can[2]),
                height: u(side.can[3]),
                transformOrigin: `${u(side.pivotInCan[0])} ${u(side.pivotInCan[1])}`,
                transform: `rotate(${side.litDeg}deg)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" src={src(`can-${name}-off`)} className="absolute inset-0 size-full max-w-none" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" data-r={stage ? "flicker" : undefined} src={src(`can-${name}-on`)} className="absolute inset-0 size-full max-w-none" />
            </div>
          )}
        </div>
      ))}
      {part === "can" && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={src("yoke-left")} className="absolute max-w-none" style={box(LEFT.yoke)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={src("yoke-right")} className="absolute max-w-none" style={box(RIGHT.yoke)} />
        </>
      )}
    </>
  );
}

const box = ([x, y, w, h]: [number, number, number, number]) => ({ left: u(x), top: u(y), width: u(w), height: u(h) });

// The lamps' 1392 × 602.7 frame, centred over the name like the hero's.
function LightsFrame({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div className="absolute" style={{ left: u(PAD), top: u(LIGHTS_TOP), width: u(1392), height: u(602.7), ...style }}>
      {children}
    </div>
  );
}

function Name({ blend }: { blend?: boolean }) {
  return (
    <span
      className="absolute text-center leading-[0.8] font-bold whitespace-nowrap"
      style={{
        left: u(PAD),
        top: u(NAME_Y),
        width: u(1392),
        fontSize: u(NAME_SIZE),
        letterSpacing: "-0.045em",
        color: "transparent",
        backgroundImage: NAME_GRADIENT,
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        mixBlendMode: blend ? "darken" : undefined,
      }}
    >
      showtime
    </span>
  );
}

// The dark stage: beams behind the name, cans in front, the lines of light on top.
function StageScene() {
  return (
    <div className="absolute inset-0" style={{ background: INK }}>
      <LightsFrame>
        <div data-r="stage-lamps" className="absolute inset-0" style={{ opacity: 0 }}>
          <div className="absolute inset-0" style={{ opacity: 0.75 }}>
            <Lamps part="beam" stage />
          </div>
        </div>
      </LightsFrame>
      <span data-r="flicker" className="absolute inset-0" style={{ opacity: 0 }}>
        <Name />
      </span>
      <LightsFrame>
        <div data-r="stage-cans" className="absolute inset-0" style={{ opacity: 0 }}>
          <Lamps part="can" stage />
        </div>
      </LightsFrame>
      <LightsFrame style={{ ["--trace-w" as string]: 2.5, ["--head-w" as string]: 4.5 }}>
        <div data-r="trace" className="absolute inset-0">
          <IntroTrace className="absolute inset-0" />
        </div>
      </LightsFrame>
    </div>
  );
}

// The pink hero as it settles: the corners' text, the name, soft-light beams, the cans lit.
function FinalScene() {
  const small = { fontSize: u(16) };
  return (
    <div className="absolute inset-0 isolate" style={{ background: PAPER, color: INK }}>
      <div className="absolute flex flex-col" style={{ left: u(PAD), top: u(PAD), width: u(600), gap: u(20) }}>
        <p className="font-semibold" style={{ fontSize: u(30), lineHeight: 1.15, letterSpacing: "-0.01em" }}>
          Venues post the nights that need music. Artists apply to the ones that fit.
        </p>
        <span className="inline-flex w-fit items-center font-bold" style={{ height: u(56), padding: `0 ${u(28)}`, fontSize: u(18), background: INK, color: PAPER }}>
          Join the waitlist
        </span>
      </div>
      <div className="absolute flex font-semibold" style={{ right: u(PAD), top: u(PAD + 4), gap: u(32), ...small }}>
        <span>For artists</span>
        <span>For venues</span>
        <span>Questions</span>
        <span>FR</span>
      </div>
      <div className="absolute flex justify-between font-semibold" style={{ left: u(PAD), right: u(PAD), bottom: u(PAD), ...small }}>
        <span>France · venues and artists</span>
        <span>Instagram · hello@showtime.baby</span>
      </div>
      <Name blend />
      <LightsFrame style={{ mixBlendMode: "soft-light" }}>
        <div data-r="final-beams" className="absolute inset-0" style={{ opacity: 0.75 }}>
          <Lamps part="beam" stage={false} />
        </div>
      </LightsFrame>
      <LightsFrame>
        <Lamps part="can" stage={false} />
      </LightsFrame>
    </div>
  );
}
