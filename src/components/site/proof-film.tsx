"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { INK, Stage, cut, label, other, sample, useSceneClock, type Key, type Piece } from "./cutout/engine";
import { FILM_ROW, crowdShape, phoneScreen } from "./cutout/crowd";
import { SolidStageGear } from "./cutout/instruments";
import { Flat, TriangleArm, drummer, heldArchtop, heldJaguar, player } from "./cutout/people";
import { scenes, sceneWords } from "./cutout/step-scenes";
import { SpotlightPieces } from "./spotlight";
import type { ProofCopy } from "./proof-steps";

// "From a free Thursday to showtime" as one film (review rounds 10 and 11, Dec 2026), on wide
// screens with motion on: the section holds the screen and the scroll runs one clock. A pink
// circle opens on the heading and fills the screen; then a bubble rises through a soda and
// becomes the stage light; she arrives, the gear shows, the light leaves; lights cross the screen
// through everyone; three artists glide to the centre; a bar of light drops onto her, the others
// walk off, bars slam in over her band and step down into the stage; it lifts them, the mic comes
// down, the crowd arrives, 21:00. Each step's words and app piece sit on the right, over the
// scene, which runs on under them; the words print in negative of whatever is under them.
// Phones, upright tablets and reduced motion keep the step tiles (proof-steps.tsx).

const STEP_AT = [0, 3.62, 9.2, 13.0]; // when each step's words come up
const S2 = 3.6; // scene 2 starts (scene 1 runs from 0)
const TOTAL = 16;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, e: number) => a + (b - a) * e;
const ease = (g: number, a: number, b: number) => cut(clamp01((g - a) / (b - a)));

// The page's scenes print in negative; here everything is drawn in plain print (pink on ink).
const plain = (p: Piece): Piece => ({ ...p, color: other(p.color) });
const more = (p: Piece, keys: Key[], at?: [number, number]): Piece => ({ ...p, at: at ?? p.at, keys: [...p.keys, ...keys] });
const shift = (p: Piece, dt: number): Piece => ({ ...p, keys: p.keys.map((k) => ({ ...k, t: k.t + dt })), draw: (time) => p.draw(time - dt) });

// The light, on the clock: the bubble rising through the soda and floating up, growing into the
// stage light, leaving (smaller as it goes, clear of her). Then lights cross the screen right
// through everyone, smallest in the middle and growing as they leave, more and more of them at
// once as she walks and the others turn up: the tension before the pick. Wherever a light is on
// someone, they print in negative.
type Spot = [number, number, number];
// the soda's bubble i = 2 sets off from the bottom at ONE (its own loop, 0.8 t + 0.286, wraps to 0)
const ONE = (2 - 0.286) / 0.8;
// From ONE to 3.6 the bubble rises in one smooth move (no stops): up out of the soda along a
// curve, small at first and growing fast at the end, into the light.
const RISE_END = 3.6;
function rise(g: number): Spot {
  const k = clamp01((g - ONE) / (RISE_END - ONE));
  const u = k * k * (3 - 2 * k);
  return [bez(720, 690, 600, u), bez(396, 200, 270, u), 4.5 + 245.5 * k ** 3];
}
const BUBBLE_UP: [number, number, Spot, Spot][] = [
  [3.6, 6.8, [600, 270, 250], [600, 270, 250]],
  [6.8, 7.6, [600, 270, 250], [1150, -170, 70]],
];
// a crossing passes through `mid` at its halfway point, smallest there
const CROSSINGS: [number, number, Spot, Spot, Spot][] = [
  [7.9, 9.3, [-260, 330, 200], [480, 300, 90], [1220, 280, 200]],
  [8.7, 10.0, [1240, 120, 200], [520, 260, 85], [-280, 420, 200]],
  [9.4, 10.6, [-260, 500, 180], [420, 340, 80], [1220, 140, 190]],
  [9.9, 11.1, [700, -260, 190], [560, 300, 80], [380, 800, 190]],
  [10.3, 11.5, [1240, 420, 180], [440, 280, 75], [-260, 260, 180]],
  [10.6, 11.7, [-240, 120, 170], [600, 360, 70], [1200, 520, 170]],
];
const bez = (a: number, m: number, b: number, u: number) => {
  const c = 2 * m - (a + b) / 2;
  return (1 - u) ** 2 * a + 2 * u * (1 - u) * c + u ** 2 * b;
};
function lightsAt(g: number): Spot[] {
  if (g >= ONE && g < RISE_END) return [rise(g)];
  const seg = BUBBLE_UP.find(([a, b]) => g >= a && g < b);
  if (seg) {
    const e = ease(g, seg[0], seg[1]);
    return [[mix(seg[2][0], seg[3][0], e), mix(seg[2][1], seg[3][1], e), mix(seg[2][2], seg[3][2], e)]];
  }
  return CROSSINGS.filter(([a, b]) => g >= a && g < b).map((x) => {
    const u = 0.5 - 0.5 * Math.cos(Math.PI * clamp01((g - x[0]) / (x[1] - x[0])));
    return [0, 1, 2].map((k) => bez(x[2][k], x[3][k], x[4][k], u)) as Spot;
  });
}

type Poly = [number, number][];
// Her moment as rectangles on a beat (Mía: no cans; forms that take over, swift and rhythmic,
// like the jazz title sequences of her reference): a bar of light drops onto her; two more slam
// in from the sides over her bandmates; the gaps close into one block; the block steps down to
// become the stage in three beats; then it lifts them.
const rect = (x0: number, y0: number, x1: number, y1: number): Poly => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const TOP = 90;
const FLOOR = 452;
const snap = (g: number, t: number) => ease(g, t, t + 0.14); // one beat: quick in, quick settle
// ease in and out (a slow start and a slow finish), for the moves that must read as one gesture;
// `gentle` is softer (no rush through the middle), for the long fall of the stage
const smooth = (g: number, a: number, b: number) => {
  const x = clamp01((g - a) / (b - a));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const gentle = (g: number, a: number, b: number) => (1 - Math.cos(Math.PI * clamp01((g - a) / (b - a)))) / 2;
function lightShapes(g: number): Poly[] {
  if (g < 11.75) return [];
  if (g < 12.85) {
    const drop = (1 - snap(g, 11.75)) * -560; // her bar falls from above
    // three lights of their own, each holding one musician and their whole instrument, with
    // dark between them (Mía: two touching kills the effect)
    const shapes: Poly[] = [rect(365, TOP + drop, 577, FLOOR + drop)];
    if (g >= 12.3) shapes.push(rect(22 - 460 * (1 - snap(g, 12.3)), TOP, 335 - 460 * (1 - snap(g, 12.3)), FLOOR));
    if (g >= 12.45) shapes.push(rect(607 + 400 * (1 - snap(g, 12.45)), TOP, 901 + 400 * (1 - snap(g, 12.45)), FLOOR));
    return shapes;
  }
  // The gaps close (Mía, round 12: the merge read as a jump): the middle bar widens first and
  // the outer two follow a beat later (overlap), each easing in and out, until they touch and
  // read as one block. The seams sit where the gaps were.
  if (g < 13.15) {
    const u = smooth(g, 12.85, 13.08);
    const o = smooth(g, 12.92, 13.15);
    return [
      rect(mix(22, 60, o), TOP, mix(335, 351, o), FLOOR),
      rect(mix(365, 349, u), TOP, mix(577, 593, u), FLOOR),
      rect(mix(607, 591, o), TOP, mix(901, 900, o), FLOOR),
    ];
  }
  // Then it comes down in one move (it stepped down in three jerks): slow out of the top, fast
  // through the middle, slowing into the floor; it lands with a small give (follow-through) and
  // settles before it lifts the band.
  const down = gentle(g, 13.3, 13.88); // a short hold once they have merged, then it comes down
  const land = clamp01((g - 13.88) / 0.14);
  const give = 7 * Math.sin(Math.PI * land) * (1 - land);
  const lift = 40 * ease(g, 14, 14.5);
  const top = mix(TOP, 440, down) + give - lift;
  const bottom = mix(FLOOR, 480, down) + give - lift;
  return [rect(60, top, 900, bottom)];
}
const pts = (q: Poly) => q.map(([x, y]) => `${x},${y}`).join(" ");
// The same piece in ink, showing only where a light is on it. Its keys move and scale its group,
// so the lights are mapped back into the group's own space.
const negative = (base: Piece, id: string): Piece => ({
  ...base,
  color: other(base.color), // a guitar's gap flips too, so it still parts the guitar from the body
  draw: (time) => {
    const v = sample(base.keys, time);
    const [ox, oy] = base.at ?? [0, 0];
    const inner = (x: number, y: number) => [(x - v.x - ox) / v.s + ox, (y - v.y - oy) / v.s + oy];
    const spots = time < 11.75 ? lightsAt(time) : [];
    const shapes = lightShapes(time);
    if (!spots.length && !shapes.length) return null;
    return (
      <g clipPath={`url(#${id})`}>
        <clipPath id={id}>
          {spots.map(([x, y, r], i) => {
            const [cx, cy] = inner(x, y);
            return <circle key={`c${i}`} cx={cx} cy={cy} r={r / v.s} />;
          })}
          {shapes.map((q, i) => <polygon key={`p${i}`} points={pts(q.map(([x, y]) => inner(x, y) as [number, number]))} />)}
        </clipPath>
        {base.draw(time)}
      </g>
    );
  },
});

// The three grow a touch as they glide to the centre, as if the camera moved in.
const ZOOM: Key[] = [{ t: 10.6, s: 1 }, { t: 11.3, s: 1.08 }];

// Her: drawn where she ends (480, feet 480) and moved there by her keys.
const HER_MOVE: Key[] = [
  { t: 4.0, x: -570 }, { t: 5.8, x: -250 }, { t: 7.6, x: -250 }, { t: 9.6, x: 170 }, { t: 10.6, x: 170 }, { t: 11.3, x: 0 },
  { t: 10.6, y: 0 }, { t: 11.3, y: -40 }, { t: 14, y: -40 }, { t: 14.5, y: -80 },
  ...ZOOM,
];
const walking = (g: number) => (g > 4.0 && g < 5.8) || (g > 7.6 && g < 9.6);
// Everyone is drawn flat (review round 2026-12-16-12, "complex"): pink in the dark, in ink
// wherever a light is on them, their instruments the detailed print with its teal plate.
const step = (time: number, on: boolean) => (on ? (Math.floor(time * 4) % 2 ? 16 : -16) : 0);
const GIG_BAG = <rect x={6} y={-196} width={20} height={118} rx={9} transform="rotate(14 16 -137)" />;
const her = (time: number) => <g transform="translate(480 480) scale(1.2)"><Flat hair="long" dress stride={step(time, walking(time))} />{GIG_BAG}</g>;

// The two others, pink like her: they drop in, glide to the centre with her (a little apart),
// and when the light drops on her they walk off into the dark, one each side.
const otherArtist = (at: number, from: number, t0: number, away: number, body: ReactNode): Piece => ({
  color: "pink",
  at: [at, 440],
  keys: [
    ...ZOOM,
    { t: t0, a: 0 }, { t: t0 + 0.06, a: 1 }, { t: 12.25, a: 1 }, { t: 12.26, a: 0 }, // gone once off screen, however wide it is
    { t: t0, y: 10 }, { t: t0 + 0.38, y: 48 }, { t: t0 + 0.52, y: 40 }, { t: 10.6, y: 40 }, { t: 11.3, y: 0 },
    { t: 10.6, x: from - at }, { t: 11.3, x: 0 }, { t: 11.8, x: 0 }, { t: 12.25, x: away },
  ],
  draw: (time) => (
    <g transform={`translate(${at} 440) scale(1.2)`}>
      <Flat hair={at < 480 ? "curly" : "cap"} stride={step(time, time > 11.8 && time < 12.25)} />
      {body}
    </g>
  ),
});

const LIFT: Key[] = [{ t: 14, y: 0 }, { t: 14.5, y: -40 }];
const at440 = (x: number) => `translate(${x} 440) scale(1.3)`; // 1.2, zoomed in by 1.08
// her band: dark wherever the wide light is (so it shows them as it opens), pink once it sinks
const band = (color: "pink" | "ink", keys: Key[]) => [...player(color, keys, at440(160), 1.3, "curly", false, heldJaguar), ...drummer(color, keys, at440(768), 1.3)];

const TRIANGLE = otherArtist(660, 850, 9.2, 760, <TriangleArm />);
const OTHER = otherArtist(300, 496, 10.0, -760, null);
const HER: Piece = { color: "pink", at: [480, 480], keys: [{ t: 3.9, a: 0 }, { t: 4.0, a: 1 }, { t: 14.2, a: 1 }, { t: 14.25, a: 0 }, ...HER_MOVE], draw: her };

// Only the part of a drawing the light is on (the gear as the light leaves it).
const inLight = (id: string, time: number, body: ReactNode) => {
  const l = lightsAt(time)[0];
  if (!l) return null;
  return (
    <g clipPath={`url(#${id})`}>
      <clipPath id={id}><circle cx={l[0]} cy={l[1]} r={l[2]} /></clipPath>
      {body}
    </g>
  );
};

function score(id: string, lang: Locale): Piece[] {
  const [s1, s2] = scenes(sceneWords[lang]);
  // pushed out by the light, then gone: off the drawing's edge they could still show under the words
  const out = (keys: Key[]) => [{ t: 3.0, x: 0, y: 0, r: 0 }, ...keys, { t: 3.6, a: 1 }, { t: 3.61, a: 0 }];
  // the table opens bigger than on the page, so its pink fills the whole frame wherever the
  // scene sits (option 3 leaves room around it)
  const bigger = (p: Piece): Piece => ({ ...p, keys: p.keys.map((k) => (k.s === 32 ? { ...k, s: 110 } : k)) });
  return [
    // 1. the poster and its words, the table, the glass and its bubbles, pushed out by the bubble
    more(bigger(plain(s1[0])), out([{ t: 3.6, x: -720, y: -560, r: -28 }]), [300, 240]),
    { ...more(bigger(plain(s1[1])), out([{ t: 3.6, x: -720, y: -560, r: -28 }]), [300, 240]), crisp: true },
    // the table: plain while it is far bigger than the screen (no paper: Safari would drop a
    // filter that large and leave the opening dark), in paper once it has nearly landed
    { ...more(bigger(plain(s1[2])), [{ t: 0.85, a: 1 }, { t: 0.86, a: 0 }]), crisp: true },
    more(bigger(plain(s1[2])), [{ t: 0.85, a: 0 }, { t: 0.86, a: 1 }, ...out([{ t: 3.6, x: -300, y: 460, r: -34 }])]),
    more(plain(s1[3]), out([{ t: 3.6, x: 420, y: -40, r: 40 }]), [712, 365]),
    // the soda's bubbles, as on the page, except bubble 2 once it carries on as the light
    more(
      {
        ...plain(s1[4]),
        draw: (time) => (
          <g>
            {Array.from({ length: 7 }, (_, i) => {
              if (i === 2 && time >= ONE) return null;
              const p = (time * 0.8 + i * 0.143) % 1;
              return <circle key={i} cx={698 + ((i * 11) % 28)} cy={396 - p * 44} r={2.5 + (i % 3)} />;
            })}
          </g>
        ),
      },
      out([{ t: 3.6, x: 420, y: -40, r: 40 }]),
      [712, 365],
    ),
    // the light (the bubble is pink wherever it is out of the soda)
    {
      color: "pink",
      keys: [],
      draw: (time) => <g>{lightsAt(time).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>,
    },
    // ...and dark while it is still in the soda
    {
      color: "ink",
      keys: [{ t: ONE - 0.01, a: 0 }, { t: ONE, a: 1 }, { t: 3.0, a: 1 }, { t: 3.01, a: 0 }],
      clip: [692, 350, 40, 50],
      draw: (time) => {
        const l = lightsAt(time)[0];
        return l && <circle cx={l[0]} cy={l[1]} r={l[2]} />;
      },
    },
    // 2. the gear and its labels. The dark gear goes when the light leaves it; its pink bits
    //    (cones, knobs, the kick's port) burn out into the dark; the labels fade.
    // the gear itself in the detailed print with its teal plate (round 2026-12-16-12): it comes up
    // with the light and goes as the light leaves it
    {
      color: "ink",
      crisp: true,
      keys: [{ t: S2 + 0.5, a: 0 }, { t: S2 + 0.9, a: 1 }, { t: 7.69, a: 1 }, { t: 7.7, a: 0 }],
      draw: (time) => {
        const gear = <g transform="translate(322 -130) scale(0.5)"><SolidStageGear id={`${id}-solid`} /></g>;
        return time < 6.8 ? gear : inLight(`${id}-gear`, time, gear);
      },
    },
    ...s2.slice(9, -1).map((p, i) => {
      // hidden until its scene starts: before that it waits above the frame, which shows on a tall window
      const shown0 = shift(plain(p), S2);
      const moves = shown0.keys.filter((k) => k.y !== undefined || k.x !== undefined).map((k) => k.t);
      const on = Math.max(S2, moves.length ? Math.min(...moves) : S2);
      const fades = shown0.keys.some((k) => k.a !== undefined); // those already appear on their own beat
      const shown = fades ? shown0 : { ...shown0, keys: [{ t: on - 0.01, a: 0 }, { t: on, a: 1 }, ...shown0.keys] };
      const pinkBit = p.color === "ink";
      const isLabel = s2.indexOf(p) >= 9;
      const draw = pinkBit
        ? (time: number) => (time < 6.8 ? shown.draw(time) : inLight(`${id}-gear${i}`, time, shown.draw(time)))
        : shown.draw;
      return more({ ...shown, draw, crisp: isLabel }, [{ t: 7.69, a: 1 }, { t: 7.7, a: 0 }]);
    }),
    // 3. the two others
    TRIANGLE,
    OTHER,
    // her band, pink once the light sinks into the stage and leaves them in the dark (round
    // 2026-12-16-12: pink in the dark, dark in the light)
    ...band("pink", [{ t: 12.9, a: 0 }, { t: 12.91, a: 1 }, ...LIFT]),
    // her
    HER,
    // the beams, the wide light, the stage
    {
      color: "pink",
      keys: [],
      draw: (time) => {
        const shapes = lightShapes(time);
        if (!shapes.length) return null;
        const legs = time >= 13.75 && shapes.length === 1 ? shapes[0][2][1] : null; // the stage's underside
        return (
          <g>
            {shapes.map((q, i) => <polygon key={i} points={pts(q)} />)}
            {legs !== null && (
              <>
                <rect x={92} y={legs} width={14} height={30} />
                <rect x={854} y={legs} width={14} height={30} />
              </>
            )}
          </g>
        );
      },
    },
    // everyone again in negative, wherever a light is on them
    negative(TRIANGLE, `${id}-tri`),
    negative(OTHER, `${id}-other`),
    negative(HER, `${id}-her`),
    ...band("pink", [{ t: 12.3, a: 0 }, { t: 12.31, a: 1 }, { t: 13.9, a: 1 }, { t: 13.91, a: 0 }]).map((p, i) => negative(p, `${id}-band${i}`)),
    // on the way up she swaps the gig bag for her guitar
    ...player("pink", [{ t: 14.2, a: 0 }, { t: 14.25, a: 1 }, ...LIFT], at440(480), 1.3, "long", true, heldArchtop),
    // a vintage mic comes down on its cable, in front of her
    {
      color: "pink",
      keys: [{ t: 14.49, a: 0 }, { t: 14.5, a: 1 }, { t: 14.5, y: -420 }, { t: 15.1, y: 0 }],
      draw: () => (
        <g>
          <rect x={430} y={-120} width={3} height={330} />
          <rect x={414} y={206} width={35} height={50} rx={14} />
          <rect x={410} y={226} width={43} height={6} rx={3} />
        </g>
      ),
    },
    {
      color: "ink",
      keys: [{ t: 14.49, a: 0 }, { t: 14.5, a: 1 }, { t: 14.5, y: -420 }, { t: 15.1, y: 0 }],
      draw: () => (
        <g>
          {[214, 222, 238, 246].map((y) => <rect key={y} x={420} y={y} width={23} height={3} rx={1.5} />)}
        </g>
      ),
    },
    // the audience, in ink against the light, a rim of it along their tops (round 2026-12-16-12)
    ...(["pink", "ink"] as const).map((color): Piece => ({
      color,
      keys: [{ t: 14.09, a: 0 }, { t: 14.1, a: 1 }, { t: 14.1, y: 260 }, { t: 14.6, y: 0 }], // early, as the stage lifts (Mía); hidden until then, or a tall window shows it waiting below
      draw: () => <g transform={color === "pink" ? "translate(0 -48)" : "translate(0 -44)"}>{FILM_ROW.map((p, i) => <g key={i}>{crowdShape(p)}</g>)}</g>,
    })),
    {
      color: "pink",
      keys: [{ t: 14.09, a: 0 }, { t: 14.1, a: 1 }, { t: 14.1, y: 260 }, { t: 14.6, y: 0 }],
      draw: () => <g transform="translate(0 -44)">{FILM_ROW.filter((p) => p.kind === "arm").map((p, i) => <g key={i}>{phoneScreen(p)}</g>)}</g>,
    },
    { color: "pink", crisp: true, keys: [{ t: 14.6, a: 0 }, { t: 14.9, a: 1 }], draw: () => label(40, 80, "21:00", 64) },
  ];
}

const fill = "absolute inset-0 h-full w-full";

export function Scene({ g, lang, className = fill, bleed = 0 }: { g: number; lang: Locale; className?: string; bleed?: number }) {
  const id = useId().replace(/:/g, "");
  const pieces = useMemo(() => score(id, lang), [id, lang]);
  return <Stage className={className} label="" decorative bg={INK} time={g} pieces={pieces} bleed={bleed} />;
}

// Stretches of the film, played once each when they come into view: the phone's tiles show the
// same moments as the film on wide screens (Mía, 16 Dec). "The booker chooses": the three artists
// in the centre, the light drops on her, the others walk off, the bars slam in over her band.
// "It's showtime": the bars close into one block, it comes down into the stage and lifts them,
// the crowd, the mic, 21:00. A little slower than real time, so they read on a small screen.
const EXTRACTS = { booker: [9.8, 12.85], showtime: [12.8, 15.4] } as const;
const EXTRACT_SPEED = 0.8;
export function FilmExtract({ lang, part }: { lang: Locale; part: keyof typeof EXTRACTS }) {
  const [from, to] = EXTRACTS[part];
  const box = useRef<HTMLDivElement>(null);
  const { time } = useSceneClock((to - from) / EXTRACT_SPEED, box, 0.1);
  return (
    <div ref={box} className="relative aspect-[16/9]">
      <Scene g={from + time * EXTRACT_SPEED} lang={lang} />
    </div>
  );
}

// Scroll → clock. From the moment the three lights are in place, the scroll runs the clock 1.5
// times faster, so the last part (the stage, the mic, the crowd) comes sooner (Mía).
const FAST_FROM = 12.6;
const FAST = 1.5;
const SCROLL_SPAN = FAST_FROM + (TOTAL - FAST_FROM) / FAST;
export const clockAt = (p: number) => {
  const s = p * SCROLL_SPAN;
  return s < FAST_FROM ? s : FAST_FROM + (s - FAST_FROM) * FAST;
};
export const stepOf = (g: number) => STEP_AT.reduce((n, t, i) => (g >= t ? i : n), 0);

// The words print in negative of whatever is under them: ink on pink, pink on ink, so the passing
// lights flip them too. They are drawn in white with a "difference" blend over the scene, which
// gives the scene's inverse colour; SWAP then maps those inverses to the brand pair (inverse of
// ink → pink, inverse of pink → ink) and leaves ink and pink themselves as they are. The app
// pieces sit on top, untouched.
const SWAP = "0.89249 0.18135 0.02772 0 -0.01549 0.50170 0.15371 -0.12936 0 0.07227 0.17918 -0.30225 0.95380 0 0.02581 0 0 0 1 0";
const TABLE_DOWN = 1.0; // the table has landed: the words and app pieces come in after it (Mía)

function Words({ copy, step }: { copy: ProofCopy; step: number }) {
  const words = copy.steps[step];
  return (
    <>
      <span className="text-[13px] font-semibold tracking-wide uppercase">{copy.heading} · {step + 1}/{copy.steps.length}</span>
      <h3 key={`t${step}`} className="animate-in fade-in text-[26px] leading-[1.05] font-bold tracking-[-0.02em] duration-300">{words.title}</h3>
      <p key={`p${step}`} className="animate-in fade-in text-[15px] leading-[1.45] duration-300">{words.text}</p>
    </>
  );
}

// The right column: once with the words (negative, inside the filter), once with the app piece
// (on top); each hides the other's half, so the two line up.
function Column({ copy, step, part }: { copy: ProofCopy; step: number; part: "words" | "pieces" }) {
  return (
    <div
      className="animate-in fade-in absolute inset-y-0 right-0 flex w-[360px] flex-col justify-center gap-2 py-6 pr-6 pl-2 duration-500"
      style={part === "words" ? { color: "#fff", mixBlendMode: "difference" } : undefined}
    >
      <div className="flex flex-col gap-2" style={part === "pieces" ? { visibility: "hidden" } : undefined}>
        <Words copy={copy} step={step} />
      </div>
      <div key={`k${step}`} className="animate-in fade-in slide-in-from-bottom-4 mt-3 duration-500" style={part === "words" ? { visibility: "hidden" } : undefined}>
        <div className="w-[375px] origin-top-left scale-[0.88]" style={{ marginBottom: "-12%" }}>
          <SpotlightPieces kind={copy.steps[step].piece} lang={copy.lang} />
        </div>
      </div>
    </div>
  );
}

export function FilmFrame({ copy, g }: { copy: ProofCopy; g: number }) {
  const step = stepOf(g);
  const swapId = `swap${useId().replace(/:/g, "")}`;
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: INK }}>
      <svg width={0} height={0} className="absolute" aria-hidden>
        <filter id={swapId} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={SWAP} />
        </filter>
      </svg>
      <div className="absolute inset-0" style={{ isolation: "isolate", filter: `url(#${swapId})` }}>
        {/* the figures stay left of the column; anything bigger (the all-pink opening, the
            lights) carries on under it */}
        <div className="absolute inset-y-0 left-0 right-[360px]">
          <Scene g={g} lang={copy.lang} className="absolute inset-0 h-full w-full overflow-visible" bleed={700} />
        </div>
        {g >= TABLE_DOWN && <Column copy={copy} step={step} part="words" />}
      </div>
      {g >= TABLE_DOWN && <Column copy={copy} step={step} part="pieces" />}
    </div>
  );
}

// The opening (Mía's storyboard, 16 Dec): a little light, always centred, comes in from the
// bottom of the window as the waitlist form starts to leave, and shoots up much faster than the
// page scrolls; once the screen holds, it drops back to the middle with a small bounce and grows
// into the pink circle that reveals the heading; once the screen is all pink the words go, and the
// film starts (its first frame is all pink too). It fills the dark wait before the circle.
export const INTRO = 0.12; // the share of the scroll the intro takes
const BALL = 9; // px, the light's radius
const SHOOT_FROM = 0.5; // how far the section has come up when the light appears
const SHOOT_TOP = 14; // % of the window: how high it shoots
// `enter`: 0 when the section's top reaches the bottom of the window, 1 when it reaches the top
function Intro({ copy, p, enter }: { copy: ProofCopy; p: number; enter: number }) {
  let y: number; // % of the frame's height
  if (enter < 1) {
    // in the window: from below its bottom edge to TOP, while the page moves half a window;
    // the frame itself still sits (1 - enter) of a window lower
    const e = clamp01((enter - SHOOT_FROM) / (1 - SHOOT_FROM));
    const inWindow = mix(104, SHOOT_TOP, 1 - (1 - e) ** 2.2);
    y = inWindow - (1 - enter) * 100;
  } else {
    const f = clamp01(p / 0.26); // the drop
    const fall = Math.min(1, (f / 0.72) ** 2); // gravity
    const bounce = f > 0.72 ? Math.sin(((f - 0.72) / 0.28) * Math.PI) * 0.08 : 0;
    y = mix(SHOOT_TOP, 50, fall) - bounce * 28;
  }
  const x = 50;
  const r = ease(p, 0.26, 0.82) * 80; // vmax: covers the screen near the end of its growth
  const out = 1 - clamp01((p - 0.8) / 0.17);
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: INK }}>
      <div
        className="absolute rounded-full bg-brand-paper"
        style={{
          left: `${x}%`,
          top: `${y}%`,
          width: `max(${BALL * 2}px, ${r * 2}vmax)`,
          height: `max(${BALL * 2}px, ${r * 2}vmax)`,
          translate: "-50% -50%",
          visibility: enter > SHOOT_FROM ? "visible" : "hidden",
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-8 text-center text-brand-ink" style={{ opacity: out }}>
        <p className="max-w-[880px] text-[60px] leading-[0.95] font-bold tracking-[-0.03em] text-balance">{copy.heading}</p>
        <p className="max-w-[560px] text-[20px] leading-[1.5] text-balance">{copy.paragraph}</p>
      </div>
    </div>
  );
}

// Scroll progress (0 → 1) → the intro, then the film. `enter` is how far the section has come up
// the window before it holds the screen.
export function Film({ copy, p, enter = 1 }: { copy: ProofCopy; p: number; enter?: number }) {
  if (p < INTRO) return <Intro copy={copy} p={p / INTRO} enter={enter} />;
  return <FilmFrame copy={copy} g={clockAt((p - INTRO) / (1 - INTRO))} />;
}

// From 1024 px with motion on (the CSS shows .proof-film and hides .proof-tiles there). The film
// only mounts once that holds, so phones never run it. Screen readers get the heading and the four
// steps as plain text; the picture is decorative.
const WIDE = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
export function ProofFilm({ copy }: { copy: ProofCopy }) {
  const section = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [p, setP] = useState(0);
  const [enter, setEnter] = useState(0);
  // Firefox and Safari move less per wheel step than Chrome, so the same film took more
  // scrolling there (Mía, 16 Dec): a shorter run gives them about the same feel.
  const [short, setShort] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const sync = () => {
      setOn(mq.matches);
      const ua = navigator.userAgent;
      setShort(/firefox/i.test(ua) || (/safari/i.test(ua) && !/chrome|chromium|crios|android/i.test(ua)));
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const el = section.current;
    if (!on || !el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      setP(clamp01(-r.top / Math.max(1, r.height - window.innerHeight)));
      setEnter(clamp01(1 - r.top / window.innerHeight));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [on]);
  return (
    <div ref={section} className="proof-film relative" style={{ height: short ? "700vh" : "1000vh" }}>
      <div className="sr-only">
        <h2>{copy.heading}</h2>
        <p>{copy.paragraph}</p>
        <ol>
          {copy.steps.map((s) => (
            <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>
          ))}
        </ol>
      </div>
      <div className="sticky top-0 h-[100svh]" aria-hidden>
        {on && <Film copy={copy} p={p} enter={enter} />}
      </div>
    </div>
  );
}
