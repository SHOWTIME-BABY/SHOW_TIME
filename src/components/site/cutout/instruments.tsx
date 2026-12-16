"use client";

import { useId } from "react";
import { INK, PINK } from "./engine";
import { FineGrain, Print, useShade } from "./print";

// The instruments, drawn with as much detail as the cans (review rounds 2026-12-16-1 to 7, Mía).
// Each is a frame of its own, drawn into a bigger drawing with `place`. Sizes on the stage are
// real ones: a mic's head is about an eighth of the amp's width.

// ——— The amp: solid speakers with a fine grain; a solid panel; a weave that breaks up like the
// print. `lite`, on the stage: plain cones and a looser weave (less detail at that size).
// `cone`, 0 to 1: how far the cones are pushed out, while the amp plays (the reward moment). ———

const SPK = [
  { cx: 200, cy: 232, r: 54 },
  { cx: 200, cy: 340, r: 48 },
];
const GRILLE = { x: 82, y: 164, w: 236, h: 236 };

function AmpPrint() {
  const { chrome, corner } = useShade();
  return (
    <g stroke="none">
      <rect x={62} y={98} width={276} height={10} rx={5} className={chrome} />
      {[[60, 96], [312, 96], [60, 392], [312, 392]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width={28} height={28} rx={6} className={corner} />)}
      <path d="M160,96 C160,66 240,66 240,96" fill="none" stroke="#fff" strokeWidth={13} />
      {/* the panel is solid: grain there did no work (Mía, round 6) */}
      <rect x={80} y={114} width={240} height={38} rx={3} />
      <rect x={GRILLE.x} y={GRILLE.y} width={GRILLE.w} height={GRILLE.h} rx={4} />
      <rect x={84} y={420} width={36} height={10} />
      <rect x={280} y={420} width={36} height={10} />
    </g>
  );
}
function AmpCut({ lite = false, cone = 0 }: { lite?: boolean; cone?: number }) {
  const uid = useId().replace(/:/g, "");
  const clip = `amp5-${uid}`;
  return (
    <g stroke="none">
      <defs>
        <FineGrain id={`fg-${uid}`} color={PINK} />
        <FineGrain id={`mesh-${uid}`} color={INK} />
        {/* the light on a cone: strong by the cap, fading out towards the rim */}
        <radialGradient id={`cone-${uid}`} cx="0.42" cy="0.4" r="0.62">
          <stop offset="0" stopColor="#fff" stopOpacity={0.95} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.12} />
        </radialGradient>
      </defs>
      {[104, 136, 168, 200, 232, 264, 296].map((x) => (
        <g key={x}>
          <circle cx={x} cy={133} r={10} />
          <rect x={x - 1.5} y={124} width={3} height={8} fill={PINK} transform={`rotate(${((x * 7) % 90) - 45} ${x} 133)`} />
        </g>
      ))}
      {/* each speaker: a solid cone, its surround, the fine light on it, and the dust cap */}
      {SPK.map((s) => (
        <g key={s.cy}>
          <circle {...s} fill={INK} />
          <g transform={`translate(${s.cx} ${s.cy}) scale(${1 + 0.07 * cone}) translate(${-s.cx} ${-s.cy})`}>
            <circle cx={s.cx} cy={s.cy} r={s.r - 5} fill="none" stroke={PINK} strokeWidth={3} />
            {!lite && <circle cx={s.cx} cy={s.cy} r={s.r - 8} fill={`url(#cone-${uid})`} filter={`url(#fg-${uid})`} />}
            <circle cx={s.cx} cy={s.cy} r={s.r * 0.24} fill={INK} />
            <circle cx={s.cx} cy={s.cy} r={s.r * 0.2} fill={PINK} />
          </g>
        </g>
      ))}
      <clipPath id={clip}><rect x={GRILLE.x} y={GRILLE.y} width={GRILLE.w} height={GRILLE.h} rx={4} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        {lite ? (
          // on the stage: fewer, plain lines (Mía, round 6: less detail at this size)
          Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${82 + i * 28 - 240},400 L${82 + i * 28},164`} stroke={INK} strokeWidth={2.4} fill="none" opacity={0.3} />)
        ) : (
          // the weave's lines break up slightly, like the print
          <g filter={`url(#mesh-${uid})`} opacity={0.4}>
            {Array.from({ length: 36 }, (_, i) => <path key={i} d={`M${82 + i * 14 - 240},400 L${82 + i * 14},164`} stroke="#fff" strokeOpacity={0.82} strokeWidth={1.8} fill="none" />)}
          </g>
        )}
      </g>
      {[[74, 110], [326, 110], [74, 406], [326, 406]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={2.6} />)}
      <rect x={168} y={176} width={64} height={16} rx={3} fill={PINK} />
      <rect x={178} y={182} width={44} height={4} rx={2} />
    </g>
  );
}
const AMP_INK = <rect x={60} y={96} width={280} height={324} rx={14} />;
// the frame (400 × 440) and where things are in it, for whoever places the amp
export const AMP_FRAME = { w: 400, h: 440, floor: 430, body: { x: 60, width: 280 }, speakers: SPK };
type Place = { x: number; y: number; width: number; height: number };
export function DetailedAmp({ place, lite = false, cone = 0, ...printing }: { place: Place; lite?: boolean; cone?: number } & Pick<Parameters<typeof Print>[0], "plate" | "edge">) {
  return <Print w={400} h={440} ink={AMP_INK} print={<AmpPrint />} cut={<AmpCut lite={lite} cone={cone} />} place={place} {...printing} />;
}

// ——— The kit: the crash tilts towards the drummer, behind the kick (we see its underside); the
// snare seen from its own level, its chrome hoops and no head ———

function KitPrint() {
  const { head, chrome, shade } = useShade();
  const rods = Array.from({ length: 10 }, (_, i) => (i / 10) * 360);
  return (
    <g stroke="none">
      <path d="M112,214 L112,404 M112,404 L84,430 M112,404 L140,430" fill="none" stroke="#fff" strokeWidth={6} />
      {/* the crash dips away from us, towards the drummer behind the kick: we see its underside */}
      <g transform="rotate(12 112 204)">
        <ellipse cx={112} cy={204} rx={80} ry={14} className={head} />
      </g>
      <circle cx={262} cy={330} r={94} fill="none" stroke="#fff" strokeWidth={13} />
      {rods.map((a) => <rect key={a} x={258} y={226} width={8} height={18} rx={2} transform={`rotate(${a} 262 330)`} />)}
      <circle cx={262} cy={330} r={80} className={head} />
      <path d="M176,380 L150,430 M348,380 L374,430" fill="none" stroke="#fff" strokeWidth={6} />
      <path d="M436,306 L436,404 M436,404 L408,430 M436,404 L464,430" fill="none" stroke="#fff" strokeWidth={5} />
      <rect x={388} y={258} width={96} height={40} className={shade} />
      <rect x={386} y={252} width={100} height={8} rx={3} className={chrome} />
      <rect x={386} y={296} width={100} height={8} rx={3} className={chrome} />
    </g>
  );
}
function KitCut() {
  return (
    <g stroke="none">
      <g transform="rotate(12 112 204)">
        {/* the bell's underside, hanging below the plate, and the edge nearest us catching light */}
        <path d="M96,206 Q112,222 128,206 Z" />
        <path d="M34,206 Q112,222 190,206" fill="none" stroke={INK} strokeWidth={2} opacity={0.4} />
      </g>
      <rect x={109} y={210} width={7} height={10} rx={2} fill={INK} />
      <circle cx={300} cy={370} r={15} />
      {/* the snare's chrome hoops: a fine line where each meets the shell */}
      <rect x={388} y={259} width={96} height={2} opacity={0.6} />
      <rect x={388} y={295} width={96} height={2} opacity={0.6} />
    </g>
  );
}
export const kit = { w: 520, h: 440, ink: <circle cx={262} cy={330} r={94} />, print: <KitPrint />, cut: <KitCut /> };

// ——— The archtop: an open-book head, its strings down to the bottom of the wood ———

const ARCH = "translate(22 40) scale(0.9) rotate(-14 200 240)";
function ArchtopPrint() {
  const { shade, chrome } = useShade();
  return (
    <g transform={ARCH}>
      <g stroke="none" className={shade}>
        <ellipse cx={200} cy={334} rx={94} ry={84} />
        <ellipse cx={200} cy={232} rx={70} ry={62} />
        <rect x={150} y={250} width={100} height={70} />
      </g>
      <rect x={189} y={40} width={22} height={170} stroke="none" />
      <path d="M187,42 L178,-12 C188,-20 196,-12 200,-16 C204,-12 212,-20 222,-12 L213,42 Z" stroke="none" />
      {[-4, 10, 24].map((y) => (
        <g key={y} stroke="none">
          <rect x={164} y={y - 3} width={16} height={6} rx={3} />
          <rect x={220} y={y - 3} width={16} height={6} rx={3} />
        </g>
      ))}
      <path d="M186,384 L214,384 L222,416 L178,416 Z" stroke="none" className={chrome} />
    </g>
  );
}
function ArchtopCut() {
  return (
    <g transform={ARCH}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${200 + s * 56} 0)`}>
          <path d="M0,262 C-10,286 10,306 0,330" fill="none" strokeWidth={5} strokeLinecap="round" />
          <circle cx={0} cy={262} r={4.5} stroke="none" />
          <circle cx={0} cy={330} r={4.5} stroke="none" />
        </g>
      ))}
      <path d="M232,300 C268,306 282,340 268,372 C258,382 246,370 244,356 Z" stroke="none" opacity={0.45} />
      <rect x={180} y={300} width={40} height={14} rx={3} stroke="none" />
      <rect x={176} y={350} width={48} height={7} rx={2} stroke="none" />
      {[60, 82, 102, 120, 137, 152, 166, 179, 191, 202].map((y) => <rect key={y} x={189} y={y} width={22} height={2} stroke="none" />)}
      {/* strings from the nut over the tailpiece to the bottom of the wood */}
      {[-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].map((d) => <path key={d} d={`M${200 + d},42 L${200 + d * 1.7},414`} strokeWidth={0.9} fill="none" opacity={0.85} />)}
    </g>
  );
}
export const archtop = { w: 400, h: 440, print: <ArchtopPrint />, cut: <ArchtopCut /> };

// ——— The Jaguar (after Mía's references): its offset head, a pickguard a touch lighter than
// the body, two switches on the left plate and three on the right, strings to the bottom bar ———

const J_BODY =
  "M205,682 C225,675 280,718 310,740 C322,749 332,746 336,740 L400,790 C412,800 424,804 444,798 C474,788 512,782 530,800 C548,820 540,900 530,960 C520,1020 548,1062 570,1120 C590,1172 574,1222 520,1242 C420,1276 282,1270 220,1222 C156,1152 150,1040 180,962 C204,902 230,850 214,800 C196,760 188,694 205,682 Z";
const J_GUARD =
  "M244,740 C280,744 318,770 336,790 L336,800 L400,800 C420,812 450,812 470,806 C500,800 516,812 514,850 C512,900 500,960 506,1004 L428,1040 L318,1044 C300,1040 270,1010 262,970 C250,910 236,860 236,800 C236,770 236,748 244,740 Z";
// after Mía's reference: a straight edge on the tuners' side, flaring out at the nut, a round
// bulb on top with a notch under it, and the long curve back down to the neck
const J_HEAD =
  "M336,266 C327.4,249.2 314,236.6 314,228.2 L380,24.5 C389.5,15 423,12.3 442,27.4 C459,42 458.8,77 425.4,87.5 C418.2,91.7 417.3,102.2 420.6,119 C430,165 444.5,194.6 442,207.2 C439.7,228 408.6,240.8 402,266 Z";
const J_POSTS = [[388, 74], [378, 106], [368, 137], [358, 169], [348, 200], [338, 232]];
const P_LEFT = "M246,744 C266,746 292,754 304,764 L310,872 C300,884 282,892 266,896 C254,862 244,800 246,744 Z";
const P_RIGHT = "M466,840 L500,830 L522,856 L520,930 L490,942 L464,918 Z";
const P_CONTROL = "M420,1032 L504,1008 C516,1006 524,1012 530,1024 L554,1104 C558,1120 550,1136 534,1140 L474,1126 C454,1112 434,1068 420,1032 Z";

function JaguarPrint() {
  const { shade, chrome } = useShade();
  return (
    <g stroke="none">
      <path d={J_BODY} className={shade} />
      <path d={J_HEAD} />
      <rect x={336} y={262} width={66} height={560} />
      {J_POSTS.map(([x, y]) => (
        <g key={y}>
          <rect x={x - 40} y={y - 3} width={36} height={6} />
          <ellipse cx={x - 44} cy={y} rx={9} ry={11} />
        </g>
      ))}
      <path d="M396,1120 C410,1040 430,960 442,900" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <rect x={312} y={1090} width={112} height={108} rx={22} className={chrome} />
    </g>
  );
}
function Switch({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 7} y={y - 9} width={14} height={18} rx={3} opacity={0.55} />
      <rect x={x - 4} y={y - 6} width={8} height={8} rx={2} />
    </g>
  );
}
function JaguarCut() {
  return (
    <g stroke="none">
      <path d={J_GUARD} fill={INK} opacity={0.35} transform="translate(4 5)" />
      {/* the guard a touch lighter than the body, almost the body's pink, so the guitar reads as one piece (Mía, rounds 6 and 7) */}
      <path d={J_GUARD} fill="#e98dbf" />
      {[P_LEFT, P_RIGHT, P_CONTROL].map((d) => <path key={d} d={d} opacity={0.3} />)}
      {[[256, 754], [298, 768], [300, 864], [266, 884], [474, 846], [512, 924], [430, 1040], [520, 1020], [542, 1124], [478, 1118]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={3.2} />)}
      {/* two switches on the left plate, three on the right */}
      {[800, 836].map((y) => <Switch key={y} x={275} y={y} />)}
      {[860, 886, 912].map((y) => <Switch key={y} x={492} y={y} />)}
      <circle cx={474} cy={1048} r={15} />
      <circle cx={500} cy={1090} r={15} />
      <circle cx={530} cy={1120} r={7} />
      {[300, 340, 378, 414, 448, 480, 510, 538, 565, 590, 614, 636, 657, 677, 696, 714, 731, 747, 762, 776].map((y) => <rect key={y} x={336} y={y} width={66} height={3} />)}
      {J_POSTS.map(([x, y]) => <circle key={y} cx={x} cy={y} r={5} />)}
      <rect x={316} y={840} width={104} height={26} rx={6} />
      <rect x={316} y={962} width={104} height={26} rx={6} />
      {[840, 962].flatMap((y) => [0, 1, 2, 3, 4, 5].map((k) => <circle key={`${y}${k}`} cx={334 + k * 13.5} cy={y + 13} r={4} fill={PINK} />))}
      <rect x={316} y={1014} width={102} height={20} rx={3} />
      {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={322 + k * 15.5} y={1018} width={10} height={12} rx={2} fill={PINK} />)}
      {/* the bar the strings end at, at the bottom */}
      <rect x={330} y={1172} width={76} height={8} rx={3} />
      {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${347 + k * 8.8},266 L${338 + k * 12},1174`} stroke={INK} strokeWidth={1.6} fill="none" opacity={0.85} />)}
    </g>
  );
}
export const jaguar = { w: 736, h: 1308, print: <JaguarPrint />, cut: <JaguarCut /> };

// ——— The mic, round 3's oval head, ribs and spine, at its real size on a stand at mouth height ———

const HEAD = { x: 182, y: 126, width: 36, height: 50, rx: 16 };
function MicSmallPrint() {
  const { chrome } = useShade();
  return (
    <g stroke="none">
      <rect {...HEAD} className={chrome} />
      <rect x={194} y={174} width={12} height={12} rx={3} className={chrome} />
      <rect x={197} y={184} width={6} height={224} className={chrome} />
      <ellipse cx={200} cy={412} rx={42} ry={9} className={chrome} />
    </g>
  );
}
function MicSmallCut() {
  const clip = `mics-${useId().replace(/:/g, "")}`;
  return (
    <g stroke="none">
      <clipPath id={clip}><rect {...HEAD} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        {Array.from({ length: 8 }, (_, i) => {
          const y = 131 + i * 6;
          return <path key={i} d={`M178,${y + 2} Q200,${y - 2} 222,${y + 2}`} fill="none" stroke={INK} strokeWidth={1.8} opacity={0.85} />;
        })}
      </g>
      <rect x={197} y={126} width={6} height={50} fill={PINK} />
      <rect x={195} y={146} width={10} height={8} rx={2} />
    </g>
  );
}
export const micSmall = { w: 400, h: 440, print: <MicSmallPrint />, cut: <MicSmallCut /> };


// ——— On the stage floor (y 1080) of the 1200 × 1226 stage frame ———

// A second ink, the brand's teal, under the pink and a little off register (review round
// 2026-12-16-9, 4: "teal off register", Mía): a real two-colour print is never quite in register.
export const TEAL_PLATE = { color: "#2f7c78", dx: 5, dy: 4 };

// The stage's line-up (review rounds 2026-12-16-10 and -12, "complex"): the amp and the mic at
// the front, the guitar upright on its stand between them, the kit further back. Every piece in
// the detailed print with the teal plate off register.
export function StageGear() {
  const pp = { plate: TEAL_PLATE };
  return (
    <>
      <Print {...kit} {...pp} place={{ x: 612, y: 700, width: 420, height: 355 }} />
      <DetailedAmp lite place={{ x: 80, y: 748, width: 300, height: 330 }} {...pp} />
      {/* the guitar's stand: a leg each side of the guitar, a cradle under its body, a post behind */}
      <path d="M444,1070 L462,1049 L516,1049 L534,1070 M462,1049 L457,1034 M516,1049 L521,1034 M489,1049 L489,978" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <g transform="rotate(10 470 1068)">
        <Print {...archtop} {...pp} place={{ x: 344, y: 802, width: 240, height: 264 }} />
      </g>
      <Print {...micSmall} {...pp} place={{ x: 440, y: 720, width: 340, height: 374 }} />
    </>
  );
}

// The stage's gear over a light, drawn small (the long film, the phone tiles): dark against the
// light, as everyone is (review round 2026-12-16-12), the teal plate off register behind it,
// and its holes (the amp's speakers, the kick's port) in pink. The full print turned to outlines
// on a pink light at that size (Mía, 16 Dec).
export function SolidStageGear({ id }: { id: string }) {
  const solid = (fid: string, color: string) => (
    <filter id={fid} filterUnits="userSpaceOnUse" x={0} y={600} width={1200} height={600} colorInterpolationFilters="sRGB">
      <feComponentTransfer in="SourceAlpha" result="solid"><feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1" /></feComponentTransfer>
      <feFlood floodColor={color} />
      <feComposite in2="solid" operator="in" />
    </filter>
  );
  return (
    <>
      <defs>
        {solid(`${id}-ink`, INK)}
        {solid(`${id}-teal`, TEAL_PLATE.color)}
      </defs>
      <g filter={`url(#${id}-teal)`} transform="translate(10 8)"><StageGear /></g>
      <g filter={`url(#${id}-ink)`}><StageGear /></g>
      <g fill={PINK}>
        <circle cx={230} cy={922} r={36} />
        <circle cx={230} cy={1003} r={32} />
        <circle cx={854} cy={999} r={14} />
      </g>
    </>
  );
}
