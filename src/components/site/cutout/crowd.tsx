import { INK, PINK } from "./engine";

// The audience, seen from behind (review rounds 2026-12-16-11 and -12, "complex"): one crowd
// for the whole site. In the dark they print pink, the back row a darker pink, each one with an
// ink gap around it; once a light is on them they turn to ink with a rim of light along their
// tops, and a phone's screen glows. Drawn in the units of whatever holds them.

export type Kind = "plain" | "bun" | "curly" | "cap" | "long" | "arm" | "tilt" | "beanie";
export type Who = { x: number; y: number; s: number; kind: Kind; bottom?: number; stand?: boolean };

function back({ x, y, s, kind, bottom }: Who) {
  const L = (dx: number) => x + dx * s;
  const T = (dy: number) => y + dy * s;
  const end = bottom ?? T(260);
  const body = `M${L(-62)},${end} L${L(-62)},${T(50)} C${L(-62)},${T(14)} ${L(-40)},${T(0)} ${L(-16)},${T(-2)} L${L(16)},${T(-2)} C${L(40)},${T(0)} ${L(62)},${T(14)} ${L(62)},${T(50)} L${L(62)},${end} Z`;
  return (
    <>
      <path d={body} />
      <rect x={L(-12)} y={T(-22)} width={24 * s} height={24 * s} />
      {/* "tilt" no longer turns the head: off its neck it looked broken (Mía, round 12) */}
      <g>
        <ellipse cx={x} cy={T(-46)} rx={27 * s} ry={32 * s} />
        {kind === "bun" && <circle cx={L(5)} cy={T(-84)} r={13 * s} />}
        {kind === "curly" && [170, 200, 230, 260, 290, 320, 350].map((a) => <circle key={a} cx={L(Math.cos((a * Math.PI) / 180) * 26)} cy={T(-50 + Math.sin((a * Math.PI) / 180) * 30)} r={14 * s} />)}
        {/* the cap's crown on the head and its peak against it (it floated like an antenna) */}
        {kind === "cap" && (
          <>
            <path d={`M${L(-28)},${T(-50)} C${L(-28)},${T(-86)} ${L(28)},${T(-86)} ${L(28)},${T(-50)} Z`} />
            <rect x={L(12)} y={T(-58)} width={30 * s} height={8 * s} rx={4 * s} />
          </>
        )}
        {kind === "beanie" && (
          <>
            <path d={`M${L(-29)},${T(-52)} C${L(-29)},${T(-90)} ${L(29)},${T(-90)} ${L(29)},${T(-52)} Z`} />
            <circle cx={x} cy={T(-82)} r={8 * s} />
          </>
        )}
        {/* long hair, down to the neck: it no longer falls over the shoulders (round 10) */}
        {kind === "long" && <path d={`M${L(-29)},${T(-50)} C${L(-34)},${T(-92)} ${L(34)},${T(-92)} ${L(29)},${T(-50)} L${L(31)},${T(-6)} L${L(-31)},${T(-6)} Z`} />}
      </g>
      {kind === "arm" && (
        // the arm up from the shoulder (not the neck, round 12), bent at the elbow, and the hand:
        // a solid shape like the rest (round 10), tapering: wide where it leaves the shoulder, narrower at the elbow, narrowest at the hand
        <path d={`M${L(34)},${T(32)} L${L(40)},${T(2)} L${L(76)},${T(-48)} L${L(67)},${T(-120)} L${L(80)},${T(-120)} L${L(97)},${T(-40)} L${L(68)},${T(20)} L${L(58)},${T(34)} Z`} />
      )}
      {kind === "arm" && <rect x={L(56)} y={T(-182)} width={34 * s} height={62 * s} rx={6 * s} />}
    </>
  );
}
// one person's shape, for drawings that paint them themselves (the long film)
export const crowdShape = back;
export const phoneScreen = (p: Who) => screen(p);
// the phone's screen, lit, facing the stage (only the dark crowd shows it)
const screen = ({ x, y, s }: Who) => <rect x={x + 61 * s} y={y - 176 * s} width={24 * s} height={48 * s} rx={3 * s} />;

// ——— one person, in the film's drawing (figures.tsx): the round head and the square body ———
// Same (x, y, s) as above, so the same places work for every crowd.

export function Crowd({ lit, people, fid, rows }: { lit: boolean; people: Who[]; fid: string; rows?: number[] }) {
  if (lit)
    return (
      <>
        {people.map((p, i) => (
          <g key={i}>
            <g filter={`url(#${fid})`} fill="#fff" transform="translate(0 -4)">{back(p)}</g>
            <g fill={INK}>{back(p)}</g>
            {p.kind === "arm" && <g fill={PINK}>{screen(p)}</g>}
          </g>
        ))}
      </>
    );
  return (
    <>
      {people.map((p, i) => (
        <g key={i}>
          <g fill={INK} stroke={INK} strokeWidth={8} strokeLinejoin="round">{back(p)}</g>
          <g filter={`url(#${fid})`} fill="#fff">{back(p)}</g>
          {rows && rows[i] === 0 && <g fill={INK} opacity={0.3}>{back(p)}</g>}
          {p.kind === "arm" && <rect x={p.x + 56 * p.s} y={p.y - 182 * p.s} width={34 * p.s} height={62 * p.s} rx={6 * p.s} fill="none" stroke={INK} strokeWidth={4 * p.s} />}
        </g>
      ))}
    </>
  );
}

// the stage (1200 × 1226): two rows, overlapping, cut by the frame
export const STAGE_BACK: Who[] = [
  { x: 150, y: 1150, s: 0.82, kind: "plain" },
  { x: 262, y: 1146, s: 0.8, kind: "bun" },
  { x: 384, y: 1154, s: 0.84, kind: "cap" },
  { x: 520, y: 1148, s: 0.8, kind: "long" },
  { x: 650, y: 1144, s: 0.82, kind: "arm" },
  { x: 770, y: 1152, s: 0.8, kind: "curly" },
  { x: 902, y: 1148, s: 0.84, kind: "tilt" },
  { x: 1036, y: 1152, s: 0.82, kind: "beanie" },
];
export const STAGE_FRONT: Who[] = [
  { x: 170, y: 1218, s: 1.2, kind: "long" },
  { x: 400, y: 1222, s: 1.24, kind: "bun" },
  { x: 640, y: 1216, s: 1.22, kind: "curly" },
  { x: 880, y: 1220, s: 1.24, kind: "long" },
  { x: 1060, y: 1216, s: 1.2, kind: "bun" },
];
export const STAGE_ROWS = [...STAGE_BACK.map(() => 0), ...STAGE_FRONT.map(() => 1)];
export const STAGE_CROWD = [...STAGE_BACK, ...STAGE_FRONT];

export const FILM_ROW: Who[] = [
  { x: 70, y: 510, s: 0.62, kind: "long" },
  { x: 168, y: 502, s: 0.6, kind: "bun" },
  { x: 268, y: 512, s: 0.64, kind: "cap" },
  { x: 368, y: 504, s: 0.6, kind: "arm" },
  { x: 470, y: 510, s: 0.62, kind: "long" },
  { x: 570, y: 502, s: 0.6, kind: "curly" },
  { x: 672, y: 512, s: 0.64, kind: "bun" },
  { x: 772, y: 504, s: 0.6, kind: "beanie" },
  { x: 874, y: 510, s: 0.62, kind: "long" },
];
