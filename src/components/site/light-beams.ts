// The hero's light beams, as a full cone out of each lens (Mía, 26 Nov 2026).
//
// The beam art (beam-left.png, beam-right.png) is half a cone: one hard edge from a
// single point, fading towards the inside. On the logo that half is enough; in the
// desktop hero each light shows the whole cone (phones keep the logo's half), so the
// half is drawn twice:
//   - as it is, starting at one end of the lens rim;
//   - mirrored across the lens's axis, starting at the other end of the rim.
// Both layouts (desktop and phone) use the same art at different scales, so the
// measurements below are in the images' own pixels.

type Point = [x: number, y: number];
type Box = [x: number, y: number, w: number, h: number];

// Measured on the art (scripts in the 26 Nov session): where the hard edge starts,
// its direction on screen, and the two ends of the lit lens on the "on" can image.
const ART = {
  left: { apex: [85, 0] as Point, edgeDeg: 32.62, rimHard: [285, 144] as Point, rimMirror: [113, 251] as Point },
  right: { apex: [1033, 0] as Point, edgeDeg: 147.38, rimHard: [5, 162] as Point, rimMirror: [182, 273] as Point },
};

export type BeamHalf = { box: Box; origin?: Point; transform?: string };

/**
 * Where to draw the two halves of one light's beam, in the layout's own units.
 * `scale` is layout units per art pixel (desktop 0.5, phone 358/600 × 0.5).
 */
function geometry(side: "left" | "right", layout: { beam: Box; can: Box; pivotInCan: Point; litDeg: number }, scale: number) {
  const art = ART[side];
  const apex: Point = [art.apex[0] * scale, art.apex[1] * scale];

  // A point on the can image → the layout, with the can's tilt in the lit pose.
  const onCan = ([px, py]: Point): Point => {
    const t = (layout.litDeg * Math.PI) / 180;
    const x = px * scale - layout.pivotInCan[0];
    const y = py * scale - layout.pivotInCan[1];
    return [
      layout.can[0] + layout.pivotInCan[0] + x * Math.cos(t) - y * Math.sin(t),
      layout.can[1] + layout.pivotInCan[1] + x * Math.sin(t) + y * Math.cos(t),
    ];
  };
  const hard = onCan(art.rimHard);
  const mirror = onCan(art.rimMirror);

  // The lens's axis: square to the rim, on the side the light shines.
  const rimDeg = (Math.atan2(mirror[1] - hard[1], mirror[0] - hard[0]) * 180) / Math.PI;
  const edge = (art.edgeDeg * Math.PI) / 180;
  const candidates = [rimDeg + 90, rimDeg - 90];
  const axis = candidates.reduce((best, deg) => {
    const r = (deg * Math.PI) / 180;
    const along = Math.cos(r) * Math.cos(edge) + Math.sin(r) * Math.sin(edge);
    const rb = (best * Math.PI) / 180;
    return along > Math.cos(rb) * Math.cos(edge) + Math.sin(rb) * Math.sin(edge) ? deg : best;
  });

  return { apex, hard, mirror, axis };
}

/**
 * The rotation that makes this light point straight down, from its lit pose: where the
 * arrival starts (the cans hang off, pointing down, then tilt in).
 */
export function downTilt(side: "left" | "right", layout: { beam: Box; can: Box; pivotInCan: Point; litDeg: number }, scale: number) {
  return 90 - geometry(side, layout, scale).axis;
}

export function beamHalves(
  side: "left" | "right",
  layout: { beam: Box; can: Box; pivotInCan: Point; litDeg: number },
  scale: number,
): [BeamHalf, BeamHalf] {
  const [, , bw, bh] = layout.beam;
  const { apex, hard, mirror, axis } = geometry(side, layout, scale);
  const at = ([x, y]: Point): Box => [x - apex[0], y - apex[1], bw, bh];
  return [
    { box: at(hard) },
    // Reflection across the axis through the apex: rotate(a) scaleY(-1) rotate(-a).
    { box: at(mirror), origin: apex, transform: `rotate(${axis.toFixed(2)}deg) scaleY(-1) rotate(${(-axis).toFixed(2)}deg)` },
  ];
}
