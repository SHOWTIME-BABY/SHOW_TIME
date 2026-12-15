"use client";

import { useId, type ReactNode } from "react";
import { Drum, INK, label, Mic, PINK, PaperFilter, Replay, Stage, Walker, W, cut, useClock, useUnits, type Piece } from "./cutout-sketches";

// Round 8 sketches (15 Dec 2026), after Mía's round 7 notes:
//   - text arrivals: grain on the beat, and type made of lines (strips, slices, outlines, a rule);
//   - the stage-life sequence (7.1.C) told across the four steps;
//   - the closing: tables and people arriving, cut-paper people, 1.B-style gear.
// Storybook only, drawn in code to judge the motion.

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, from: number, dur: number) => clamp((t - from) / dur);

// ---------- 1. Text that arrives ----------

const HEADING = ["Too", "many", "stages", "are", "dark"];
const LEAD = "People want to play. People want to listen.";
const HX = 60;
const HY = 230; // heading baseline
const HS = 64; // heading size
const LY = 300;

export type TextForm = "beat" | "strips" | "slices" | "outline" | "rule";

function TextSvg({ children, label: aria }: { children: (ids: { pink: string; clip: string }) => ReactNode; label: string }) {
  const { ref, scale } = useUnits();
  const fid = useId().replace(/:/g, "");
  return (
    <svg ref={ref} viewBox={`0 0 ${W} 400`} className="block w-full" style={{ background: INK }} role="img" aria-label={aria}>
      <defs>
        <PaperFilter id={`${fid}-pink`} color={PINK} scale={scale} />
      </defs>
      {children({ pink: `${fid}-pink`, clip: `${fid}-clip` })}
    </svg>
  );
}

const headingText = (props: React.SVGProps<SVGTextElement> = {}) => (
  <text x={HX} y={HY} style={{ font: `700 ${HS}px var(--font-sans, sans-serif)`, letterSpacing: "-0.03em" }} {...props}>
    {HEADING.join(" ")}
  </text>
);
const leadText = (props: React.SVGProps<SVGTextElement> = {}) => (
  <text x={HX} y={LY} style={{ font: "400 28px var(--font-sans, sans-serif)" }} {...props}>
    {LEAD}
  </text>
);

export function TextForms({ form }: { form: TextForm }) {
  const { time: t, play } = useClock(2.4);
  // the lead line, the same for all: out of the grain once the heading has landed
  const leadIn = span(t, form === "beat" ? 1.45 : 1.15, 0.5);
  return (
    <div className="flex flex-col gap-sm">
      <TextSvg label={`Sketch: text arrives (${form})`}>
        {({ pink, clip }) => (
          <>
            {form === "beat" && (
              // One word per beat, swung (long, short), each out of the grain in 0.3 s.
              <g filter={`url(#${pink})`} fill="#fff">
                <text x={HX} y={HY} style={{ font: `700 ${HS}px var(--font-sans, sans-serif)`, letterSpacing: "-0.03em" }}>
                  {HEADING.map((w, i) => {
                    const at = [0, 0.3, 0.45, 0.75, 0.9][i];
                    return (
                      <tspan key={w} fillOpacity={span(t, at, 0.3)}>
                        {w}{i < HEADING.length - 1 ? " " : ""}
                      </tspan>
                    );
                  })}
                </text>
              </g>
            )}

            {form === "strips" && (
              // Seven strips of the heading slide in, alternately from left and right, and lock into the letters.
              <g filter={`url(#${pink})`} fill="#fff">
                <defs>
                  {Array.from({ length: 7 }, (_, i) => (
                    <clipPath key={i} id={`${clip}-${i}`}>
                      <rect x={0} y={HY - 50 + i * 9} width={W} height={9.4} />
                    </clipPath>
                  ))}
                </defs>
                {Array.from({ length: 7 }, (_, i) => {
                  const p = cut(span(t, i * 0.06, 0.55));
                  const from = i % 2 ? 1 : -1;
                  return (
                    <g key={i} clipPath={`url(#${clip}-${i})`}>
                      <g transform={`translate(${from * (1 - p) * 900} 0)`}>{headingText()}</g>
                    </g>
                  );
                })}
              </g>
            )}

            {form === "slices" && (
              // Vertical slices rise into place from behind the baseline, left to right, like a fader bank.
              <g filter={`url(#${pink})`} fill="#fff">
                <defs>
                  <clipPath id={`${clip}-window`}>
                    <rect x={0} y={HY - 60} width={W} height={74} />
                  </clipPath>
                  {Array.from({ length: 24 }, (_, i) => (
                    <clipPath key={i} id={`${clip}-${i}`}>
                      <rect x={HX + i * 34} y={0} width={34.5} height={400} />
                    </clipPath>
                  ))}
                </defs>
                <g clipPath={`url(#${clip}-window)`}>
                  {Array.from({ length: 24 }, (_, i) => {
                    const p = cut(span(t, i * 0.03, 0.45));
                    return (
                      <g key={i} clipPath={`url(#${clip}-${i})`}>
                        <g transform={`translate(0 ${(1 - p) * 76})`}>{headingText()}</g>
                      </g>
                    );
                  })}
                </g>
              </g>
            )}

            {form === "outline" && (
              // The letters are drawn as lines first, then filled in with grain.
              <g filter={`url(#${pink})`}>
                {headingText({
                  fill: "#fff",
                  fillOpacity: span(t, 0.75, 0.45),
                  stroke: "#fff",
                  strokeWidth: 2.5,
                  strokeDasharray: 400,
                  strokeDashoffset: 400 * (1 - cut(span(t, 0, 0.85))),
                })}
              </g>
            )}

            {form === "rule" && (
              // A rule shoots across, then the heading rises out of it; the rule thins to a hairline.
              <g filter={`url(#${pink})`} fill="#fff">
                <defs>
                  <clipPath id={`${clip}-above`}>
                    <rect x={0} y={0} width={W} height={HY + 14} />
                  </clipPath>
                </defs>
                <rect x={HX} y={HY + 14} width={840 * cut(span(t, 0, 0.4))} height={10 - 7 * span(t, 0.75, 0.4)} />
                <g clipPath={`url(#${clip}-above)`}>
                  <g transform={`translate(0 ${(1 - cut(span(t, 0.35, 0.5))) * 80})`}>{headingText()}</g>
                </g>
              </g>
            )}

            <g filter={`url(#${pink})`} fill="#fff">{leadText({ fillOpacity: leadIn })}</g>
          </>
        )}
      </TextSvg>
      <Replay play={play} />
    </div>
  );
}

// ---------- 2. The four steps, told as stage life ----------

const people = (x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-58} r={16} />
    <path d="M-30,0 L-30,-18 Q-30,-38 -12,-40 L12,-40 Q30,-38 30,-18 L30,0 Z" />
  </g>
);

const STEPS: Piece[][] = [
  // 1. The venue posts the night: a wall, a poster pinned with the date, the bar below.
  [
    { color: "ink", keys: [{ t: 0, x: -560 }, { t: 0.5, x: 0 }], draw: () => <rect x={70} y={40} width={470} height={390} /> },
    { color: "pink", at: [300, 70], keys: [{ t: 0.5, y: -300, r: -14 }, { t: 0.95, y: 0, r: -4 }], draw: () => <rect x={190} y={80} width={230} height={280} /> },
    { color: "ink", keys: [{ t: 0.95, a: 0 }, { t: 1.3, a: 1 }], draw: () => <g transform="rotate(-4 300 70)">{label(214, 170, "THU", 46)}{label(214, 250, "12", 92)}{label(216, 320, "band wanted", 24)}</g> },
    { color: "ink", keys: [{ t: 0.7, x: 700 }, { t: 1.2, x: 0 }], draw: () => <rect x={0} y={448} width={W} height={92} /> },
    { color: "pink", keys: [{ t: 1.4, a: 0 }, { t: 1.7, a: 1 }], draw: () => <g><rect x={640} y={404} width={30} height={44} /><rect x={700} y={392} width={34} height={56} /></g> },
    { color: "ink", keys: [{ t: 1.6, a: 0 }, { t: 1.95, a: 1 }], draw: () => <g><rect x={790} y={330} width={90} height={14} /><rect x={829} y={344} width={12} height={104} /></g> },
  ],
  // 2. Artists see the stage first: a spotlight opens on the gear, piece by piece; an artist walks up to look.
  [
    { color: "ink", at: [600, 270], keys: [{ t: 0, s: 0 }, { t: 0.5, s: 1 }], draw: () => <circle cx={600} cy={270} r={240} /> },
    { color: "pink", keys: [{ t: 0.6, a: 0 }, { t: 0.9, a: 1 }], draw: () => <g><rect x={470} y={250} width={90} height={130} /><circle cx={515} cy={292} r={22} fill={INK} /><circle cx={515} cy={346} r={18} fill={INK} /></g> },
    { color: "pink", keys: [{ t: 0.95, a: 0 }, { t: 1.25, a: 1 }], draw: () => <g transform="translate(620 384)"><Mic /></g> },
    { color: "pink", keys: [{ t: 1.3, a: 0 }, { t: 1.6, a: 1 }], draw: () => <g transform="translate(720 330) scale(0.75)"><Drum /></g> },
    { color: "ink", keys: [{ t: 0.9, a: 0 }, { t: 1.2, a: 1 }], draw: () => label(30, 90, "bass amp", 26) },
    { color: "ink", keys: [{ t: 1.25, a: 0 }, { t: 1.55, a: 1 }], draw: () => label(30, 130, "2 mics", 26) },
    { color: "ink", keys: [{ t: 1.6, a: 0 }, { t: 1.9, a: 1 }], draw: () => label(30, 170, "drum kit", 26) },
    { color: "ink", keys: [{ t: 0.4, x: -300 }, { t: 2.2, x: 0 }], draw: (time) => <g transform="translate(250 520) scale(1.1)"><Walker time={time} /></g> },
  ],
  // 3. The booker chooses: three artists on the band; the light falls on one, who steps forward.
  [
    { color: "ink", keys: [{ t: 0, x: -W }, { t: 0.5, x: 0 }], draw: () => <rect x={0} y={200} width={W} height={300} /> },
    ...[300, 480, 660].map((x, i) => ({
      color: "pink" as const,
      keys: i === 1 ? [{ t: 0.55 + i * 0.15, a: 0 }, { t: 0.85 + i * 0.15, a: 1 }] : [{ t: 0.55 + i * 0.15, a: 0 }, { t: 0.85 + i * 0.15, a: 1 }, { t: 1.6, a: 1 }, { t: 2.0, a: 0.35 }],
      draw: () => <g transform={`translate(${x} 480) scale(1.2)`}><Walker time={0} /></g>,
    })),
    { color: "pink", keys: [{ t: 1.4, a: 0 }, { t: 1.6, a: 1 }], draw: () => <path d="M440,0 L520,0 L560,500 L400,500 Z" /> },
    { color: "ink", at: [480, 480], keys: [{ t: 1.6, a: 0, s: 1 }, { t: 1.7, a: 1 }, { t: 2.1, s: 1.12 }], draw: () => <g transform="translate(480 480) scale(1.2)"><Walker time={0} /></g> },
  ],
  // 4. It's showtime: the stage, the artist at the mic, the crowd rising in front, 21:00.
  [
    { color: "ink", keys: [{ t: 0, y: -440 }, { t: 0.5, y: 0 }], draw: () => <rect x={120} y={0} width={720} height={400} /> },
    { color: "pink", keys: [{ t: 0.5, a: 0 }, { t: 0.7, a: 1 }], draw: () => <path d="M300,0 L520,400 L380,400 Z M660,0 L440,400 L580,400 Z" /> },
    { color: "ink", keys: [{ t: 0.8, a: 0 }, { t: 1.05, a: 1 }], draw: () => <g><g transform="translate(470 392)"><Mic /></g><g transform="translate(510 392) scale(1.15)"><Walker time={0} /></g></g> },
    { color: "ink", keys: [{ t: 1.0, y: 160 }, { t: 1.6, y: 0 }], draw: () => <g>{[90, 190, 290, 390, 490, 590, 690, 790, 890].map((x, i) => <g key={x}>{people(x, 560 - (i % 2) * 12, 1.3)}</g>)}</g> },
    { color: "pink", keys: [{ t: 1.4, a: 0 }, { t: 1.7, a: 1 }], draw: () => label(150, 70, "21:00", 48) },
  ],
];

export function StepScene({ step }: { step: 1 | 2 | 3 | 4 }) {
  const { time, play } = useClock(2.6);
  return (
    <div className="flex flex-col gap-sm">
      <Stage pieces={STEPS[step - 1]} time={time} onTwos={false} bg={PINK} label={`Sketch: step ${step} as stage life`} />
      <Replay play={play} />
    </div>
  );
}

// ---------- 3. The closing: tables, people arriving, a small stage ----------

const CH = 720;
// The scene sits between the buttons (y 352) and the last line (its top at about y 605).
const FLOOR = 590;

// A cut-paper person that walks in, then sits at a table or stands.
function arriving(fromX: number, toX: number, at: number, walk: number, pose: "sit" | "stand", scale = 0.62): Piece {
  return {
    color: "pink",
    keys: [{ t: at, x: fromX - toX, a: 0 }, { t: at + 0.15, a: 1 }, { t: at + walk, x: 0 }],
    draw: (time) => {
      const walking = time < at + walk;
      if (walking || pose === "stand") return <g transform={`translate(${toX} ${FLOOR}) scale(${scale})`}><Walker time={walking ? time : 0} /></g>;
      // seated: head and shoulders above the table top
      return (
        <g transform={`translate(${toX} ${FLOOR - 52}) scale(${scale})`}>
          <circle cx={0} cy={-150} r={17} />
          <path d="M-20,-128 L20,-128 L24,-60 L-24,-60 Z" />
        </g>
      );
    },
  };
}

const table = (x: number) => (
  <g key={x}>
    <rect x={x - 46} y={FLOOR - 52} width={92} height={9} />
    <rect x={x - 4} y={FLOOR - 43} width={8} height={43} />
    <rect x={x - 22} y={FLOOR - 4} width={44} height={4} />
  </g>
);

export function ClosingTables() {
  const { time, play } = useClock(5);
  const { ref, scale } = useUnits();
  const fid = useId().replace(/:/g, "");
  const pieces: Piece[] = [
    // tables land first, on the beat
    ...[150, 330, 510].map((x, i) => ({ color: "pink" as const, keys: [{ t: 0.1 + i * 0.18, y: 40, a: 0 }, { t: 0.4 + i * 0.18, y: 0, a: 1 }], draw: () => table(x) })),
    arriving(-80, 118, 0.6, 1.6, "sit"),
    arriving(-80, 182, 1.0, 1.7, "sit"),
    arriving(1040, 298, 0.9, 2.0, "sit"),
    arriving(1040, 362, 1.4, 1.9, "sit"),
    arriving(-80, 478, 1.8, 2.0, "sit"),
    arriving(1040, 610, 1.2, 1.6, "stand"),
    arriving(1040, 660, 2.0, 1.6, "stand"),
  ];
  // The little stage on the right, in 1.B's style: ink bodies, pink grain outlines, lit at the end.
  const lit = span(time, 3.6, 0.4);
  return (
    <div className="flex flex-col gap-sm">
      <svg ref={ref} viewBox={`0 0 ${W} ${CH}`} className="block w-full" style={{ background: INK }} role="img" aria-label="Sketch: the closing with tables and people arriving">
        <defs>
          <PaperFilter id={`${fid}-pink`} color={PINK} scale={scale} />
        </defs>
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
        <g filter={`url(#${fid}-pink)`} fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" style={{ opacity: 0.45 + 0.55 * lit }}>
          <path d={`M740,${FLOOR} L940,${FLOOR}`} />
          <rect x={760} y={FLOOR - 112} width={84} height={112} rx={5} />
          <circle cx={802} cy={FLOOR - 74} r={22} />
          <circle cx={802} cy={FLOOR - 28} r={18} />
          <path d={`M900,${FLOOR} L900,${FLOOR - 120} M880,${FLOOR} L920,${FLOOR}`} />
          <rect x={894} y={FLOOR - 146} width={12} height={28} rx={6} transform={`rotate(-16 900 ${FLOOR - 132})`} />
        </g>
        {/* the stage's light comes on once the room is full */}
        <g filter={`url(#${fid}-pink)`} fill="#fff" style={{ opacity: lit * 0.6 }}>
          <path d={`M800,380 L880,380 L960,${FLOOR} L720,${FLOOR} Z`} />
        </g>
        {pieces.map((piece, i) => {
          const tt = time;
          // reuse the paper look for the people and tables
          const k = piece.keys;
          const get = (prop: "x" | "y" | "a") => {
            const ks = k.filter((q) => q[prop] !== undefined);
            if (!ks.length) return prop === "a" ? 1 : 0;
            if (tt <= ks[0].t) return ks[0][prop]!;
            for (let j = 1; j < ks.length; j++) if (tt <= ks[j].t) return ks[j - 1][prop]! + (ks[j][prop]! - ks[j - 1][prop]!) * cut((tt - ks[j - 1].t) / (ks[j].t - ks[j - 1].t));
            return ks[ks.length - 1][prop]!;
          };
          const a = get("a");
          if (a <= 0.01) return null;
          return (
            <g key={i} filter={`url(#${fid}-pink)`}>
              <g fill="#fff" style={{ opacity: a }} transform={`translate(${get("x")} ${get("y")})`}>
                {piece.draw(tt)}
              </g>
            </g>
          );
        })}
        <text x={W / 2} y={CH - 24} textAnchor="middle" fill={PINK} style={{ font: "700 128px var(--font-sans, sans-serif)", letterSpacing: "-0.045em" }}>
          or venue?
        </text>
      </svg>
      <Replay play={play} />
    </div>
  );
}

