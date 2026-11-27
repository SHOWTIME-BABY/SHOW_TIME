// The desktop hero's light beams, as a full cone out of each lens (Mía, 26–27 Nov 2026).
// Phones draw only the first half (one half-beam per can, like the logo): the same art for
// both and from the lens tip, but at the logo's angle, since there the lights never turn.
//
// The beam art is half a cone: one hard edge from a single point, fading towards the
// inside. On the logo that half is enough; on desktop each light shows the whole cone,
// so the half is drawn twice:
//   - once with its edge starting at one end of the lens rim;
//   - once mirrored across the lens's axis, starting at the other end.
// Both lights use the same art (beam-left.png, flipped for the right can) and the same
// opening either side of the axis, so the two cones match when they point the same way.
// Measurements are in the images' own pixels; layouts pass their scale.

type Point = [x: number, y: number];
type Box = [x: number, y: number, w: number, h: number];
type Layout = { can: Box; pivotInCan: Point; litDeg: number };

// beam-left.png: 1113 × 1128 px, its hard edge starts at (85, 0) and runs at 32.62°.
const BEAM = { src: "beam-left", w: 1113, h: 1128, apex: [85, 0] as Point, edgeDeg: 32.62 };

// The two ends of the lit lens on each "on" can image (where it differs from the "off"
// image, measured 27 Nov 2026), upper end first.
const RIM = {
  left: { upper: [272, 160] as Point, lower: [118, 269] as Point },
  right: { upper: [17, 160] as Point, lower: [171, 268] as Point },
};

// How far the cone opens either side of the lens's axis, the same for both lights.
const HALF_OPENING = 14;

function geometry(side: "left" | "right", layout: Layout, scale: number) {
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
  const upper = onCan(RIM[side].upper);
  const lower = onCan(RIM[side].lower);
  // The lens's axis: square to the rim, on the side the light shines (downwards, away from the can).
  const rimDeg = (Math.atan2(lower[1] - upper[1], lower[0] - upper[0]) * 180) / Math.PI;
  const axis = side === "left" ? rimDeg - 90 : rimDeg + 90;
  return { upper, lower, axis };
}

/**
 * The rotation that makes this light point straight down, from its lit pose: where the
 * arrival starts (the cans hang off, pointing down, then tilt in).
 */
export function downTilt(side: "left" | "right", layout: Layout, scale: number) {
  return 90 - geometry(side, layout, scale).axis;
}

export type BeamHalf = { src: string; box: Box; origin: Point; transform: string };

/**
 * Where to draw the two halves of one light's beam, in the layout's own units.
 * `scale` is layout units per art pixel (desktop 0.5, phone 358/600 × 0.5).
 * `logoAngle` keeps the art's own edge angle instead of the shared opening (phones).
 */
export function beamHalves(side: "left" | "right", layout: Layout, scale: number, logoAngle = false): [BeamHalf, BeamHalf] {
  const { upper, lower, axis } = geometry(side, layout, scale);
  const apex: Point = [BEAM.apex[0] * scale, BEAM.apex[1] * scale];
  const size: [number, number] = [BEAM.w * scale, BEAM.h * scale];
  // The art's edge on screen (flipped for the right can), and the turn that puts it
  // HALF_OPENING from the axis, on the upper side.
  const flip = side === "right" ? " scaleX(-1)" : "";
  const edge = side === "right" ? 180 - BEAM.edgeDeg : BEAM.edgeDeg;
  const want = side === "right" ? axis + HALF_OPENING : axis - HALF_OPENING;
  const turn = `rotate(${(logoAngle ? 0 : want - edge).toFixed(2)}deg)${flip}`;
  // Reflection across the axis through the apex: rotate(a) scaleY(-1) rotate(-a).
  const reflect = `rotate(${axis.toFixed(2)}deg) scaleY(-1) rotate(${(-axis).toFixed(2)}deg)`;
  const at = ([x, y]: Point): Box => [x - apex[0], y - apex[1], size[0], size[1]];
  return [
    { src: BEAM.src, box: at(upper), origin: apex, transform: turn },
    { src: BEAM.src, box: at(lower), origin: apex, transform: `${reflect} ${turn}` },
  ];
}
