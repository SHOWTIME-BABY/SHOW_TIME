import { BrandLockup } from "./brand-lockup";

// The lockup's spacing map (design-system/brand/GUIDELINES.md §3), drawn over the real
// lockup. Coordinates are in lockup units at 1× (the footer on desktop): origin = the
// print's top-left corner column and the name block's top. Measured 25 Nov 2026.
const G = {
  name: { x1: 143.5, x2: 461, y1: 6, y2: 209 },
  square: { x1: 53.1, x2: 550.3, y1: 226.8, y2: 723.9 },
  taglineTop: 762.4,
  yokeTop: 123.2,
  lamps: { x1: 1, x2: 600 },
  axis: 301.7,
  bottom: 815,
  clear: 76,
};

function Tag({ x, y, children, align = "left" }: { x: number; y: number; children: string; align?: "left" | "right" | "center" }) {
  const shift = align === "right" ? "-100%" : align === "center" ? "-50%" : "0";
  return (
    <span
      className="absolute bg-brand-ink px-1.5 py-0.5 text-[12px] leading-tight font-semibold whitespace-nowrap text-brand-paper"
      style={{ left: `calc(var(--k) * ${x}px)`, top: `calc(var(--k) * ${y}px)`, transform: `translate(${shift}, -50%)` }}
    >
      {children}
    </span>
  );
}

export function SpacingMap({ scale = 0.8, tagline = "Light the night." }: { scale?: number; tagline?: string }) {
  const c = G.clear;
  const w = 600 + 2 * c;
  const h = G.bottom + 2 * c;
  const line = { stroke: "#ffffff", strokeWidth: 1.5 / scale, fill: "none" };
  const dash = { ...line, strokeDasharray: `${6 / scale} ${4 / scale}` };
  return (
    <div className="relative" style={{ ["--k" as string]: scale, width: w * scale, height: h * scale }}>
      <BrandLockup scale={scale} tagline={tagline} className="absolute" style={{ left: c * scale, top: c * scale }} />
      <svg aria-hidden className="absolute inset-0 overflow-visible" width={w * scale} height={h * scale} viewBox={`${-c} ${-c} ${w} ${h}`}>
        {/* Clear space (4x) and the shared axis */}
        <rect x={G.lamps.x1 - c} y={G.name.y1 - c} width={G.lamps.x2 - G.lamps.x1 + 2 * c} height={G.bottom - G.name.y1 + 2 * c - 8} {...dash} />
        <line x1={G.axis} x2={G.axis} y1={G.name.y1 - 30} y2={G.bottom + 20} {...dash} />
        {/* Name box and square */}
        <rect x={G.name.x1} y={G.name.y1} width={G.name.x2 - G.name.x1} height={G.name.y2 - G.name.y1} {...dash} />
        <rect x={G.square.x1} y={G.square.y1} width={G.square.x2 - G.square.x1} height={G.square.y2 - G.square.y1} {...dash} />
        {/* 1: x, name → square; 2: 2x, square → tagline */}
        <line x1={340} x2={340} y1={G.name.y2} y2={G.square.y1} {...line} />
        <line x1={340} x2={340} y1={G.square.y2} y2={G.taglineTop} {...line} />
        {/* 3: name width */}
        <line x1={G.name.x1} x2={G.name.x2} y1={G.name.y1 - 14} y2={G.name.y1 - 14} {...line} />
        {/* S: square width */}
        <line x1={G.square.x1} x2={G.square.x2} y1={690} y2={690} {...line} />
        {/* 5: yokes start at the square's edges */}
        <line x1={G.square.x1} x2={G.square.x1} y1={G.yokeTop - 10} y2={G.square.y1} {...dash} />
        <line x1={G.square.x2} x2={G.square.x2} y1={G.yokeTop - 10} y2={G.square.y1} {...dash} />
        {/* 6: lamps beyond the square */}
        <line x1={G.lamps.x1} x2={G.square.x1} y1={250} y2={250} {...line} />
        <line x1={G.square.x2} x2={G.lamps.x2} y1={250} y2={250} {...line} />
      </svg>
      <div className="absolute inset-0" style={{ left: c * scale, top: c * scale }}>
        <Tag x={348} y={(G.name.y2 + G.square.y1) / 2}>x</Tag>
        <Tag x={348} y={(G.square.y2 + G.taglineTop) / 2}>2x</Tag>
        <Tag x={G.axis} y={G.name.y1 - 14} align="center">0.64 S</Tag>
        <Tag x={G.axis} y={690} align="center">S (square)</Tag>
        <Tag x={G.square.x1 - 8} y={G.yokeTop + 4} align="right">yokes start at the edges</Tag>
        <Tag x={G.lamps.x1} y={270}>0.105 S</Tag>
        <Tag x={G.lamps.x2} y={270} align="right">0.105 S</Tag>
        <Tag x={G.axis + 6} y={G.bottom + 30}>axis</Tag>
        <Tag x={G.lamps.x1 - c + 4} y={G.name.y1 - c + 12}>clear space 4x</Tag>
      </div>
    </div>
  );
}
