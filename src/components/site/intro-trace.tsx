// Lines of light that trace the two lights (yoke + can, outer edge only) at
// the start of the arrival, before the cans appear. Shown by CSS only while
// the arrival plays (globals.css: .intro-trace). Paths are the outer edge of
// the artwork in its starting pose (pointing down), traced from the PNGs in
// public/brand/intro/ in each frame's own units. Regenerated 27 Nov 2026 for the
// straight-down start (desktop 45.22° / −40.37°, phone 35.29° / −35.04°, from
// light-beams.ts downTilt): change those angles and these paths must follow.

const DESKTOP = {
  view: "0 0 1392 602.7",
  paths: [
    "M182.3,1.3 L223.8,1.3 L223.8,13.8 L207.8,14.3 L208.3,48.3 L254.8,48.3 L255.8,69.8 L255.3,89.3 L256.8,122.3 L256.3,134.8 L257.3,142.3 L256.3,149.3 L254.8,150.8 L251.3,152.3 L250.8,153.3 L245.8,154.8 L245.3,155.8 L241.3,156.3 L236.8,158.3 L228.3,159.3 L226.8,160.3 L221.8,160.3 L219.3,161.3 L217.3,160.8 L212.3,161.8 L191.3,161.8 L172.3,159.3 L156.8,154.3 L151.3,151.3 L148.8,148.8 L148.3,147.8 L149.3,129.3 L148.8,119.3 L150.3,75.3 L150.3,48.8 L156.8,49.3 L198.3,48.3 L198.3,14.3 L182.8,13.8 L182.3,1.8 Z",
    "M1084.3,7.8 L1124.8,7.8 L1124.8,21.3 L1108.8,21.8 L1109.3,56.3 L1154.3,56.8 L1157.3,60.8 L1158.3,104.8 L1157.8,120.3 L1158.8,141.3 L1158.8,155.3 L1157.3,158.3 L1146.8,163.8 L1127.3,168.3 L1121.8,168.3 L1118.8,169.3 L1094.3,169.3 L1073.3,166.3 L1071.8,165.3 L1067.3,164.8 L1066.8,163.8 L1062.8,163.3 L1060.8,161.8 L1057.3,160.8 L1051.3,156.8 L1050.3,155.3 L1051.3,129.3 L1050.8,120.3 L1051.8,111.8 L1051.3,101.8 L1052.3,86.3 L1051.8,77.3 L1052.8,68.8 L1052.3,56.3 L1100.3,55.8 L1100.3,21.8 L1084.3,21.3 L1084.3,8.3 Z",
  ],
};
const PHONE = {
  view: "0 0 358 470",
  paths: [
    "M30.3,3.4 L54.8,3.4 L54.8,11.6 L45.3,11.8 L45.4,32.3 L60.9,32.3 L64.1,31.9 L65.4,32.3 L69.3,31.9 L73.6,32.1 L73.9,33.4 L73.8,40.9 L74.1,41.9 L73.9,46.9 L74.3,47.9 L73.9,49.1 L74.3,51.6 L74.1,56.6 L74.6,66.1 L74.4,71.1 L74.8,73.1 L74.4,74.4 L74.8,76.1 L74.6,83.3 L74.9,84.6 L74.8,86.6 L75.1,87.6 L75.1,91.6 L73.8,93.1 L72.8,93.4 L72.4,93.9 L70.6,94.9 L69.9,94.9 L68.9,95.6 L68.3,95.6 L68.1,95.9 L65.9,96.4 L65.1,96.9 L64.1,96.9 L63.8,97.4 L61.8,97.6 L61.4,97.9 L60.6,97.8 L57.1,98.4 L56.9,98.8 L56.3,98.6 L56.1,98.9 L55.4,98.8 L55.3,99.1 L53.9,98.9 L52.1,99.4 L49.3,99.3 L48.3,99.6 L45.9,99.4 L44.9,99.8 L37.6,99.8 L34.9,99.3 L31.8,99.3 L26.9,98.3 L24.4,98.1 L22.6,97.4 L20.4,97.1 L19.1,96.4 L17.8,96.3 L16.9,95.6 L15.3,95.3 L13.3,93.8 L12.6,93.8 L11.4,92.9 L11.3,92.4 L10.3,91.6 L10.3,84.8 L10.6,83.4 L10.6,66.3 L10.9,65.4 L10.6,61.6 L10.9,60.8 L10.8,53.6 L11.1,52.8 L11.1,49.9 L10.8,48.9 L11.1,48.1 L10.9,43.6 L11.3,40.1 L11.3,32.3 L15.8,32.1 L17.4,32.4 L20.9,32.1 L39.8,32.1 L39.8,11.8 L30.4,11.6 L30.3,3.6 Z",
    "M305.3,3.4 L329.6,3.4 L329.6,11.6 L320.1,11.8 L320.3,32.1 L333.1,32.1 L334.1,32.4 L347.1,32.3 L348.9,34.9 L348.9,47.4 L349.3,49.4 L349.1,57.6 L349.4,58.4 L349.1,59.4 L349.1,62.3 L349.4,63.1 L349.3,72.4 L349.6,73.3 L349.3,74.3 L349.3,77.1 L349.6,77.9 L349.4,85.1 L349.8,85.9 L349.6,91.4 L348.9,92.6 L347.4,93.8 L346.3,94.1 L344.4,95.4 L343.1,95.6 L342.3,96.3 L341.1,96.3 L340.6,96.8 L339.1,96.9 L338.6,97.4 L338.1,97.3 L335.1,97.9 L334.8,98.3 L329.8,98.8 L328.9,99.1 L326.3,99.1 L325.8,99.4 L318.4,99.4 L317.6,99.8 L315.6,99.4 L311.3,99.4 L310.3,99.1 L308.9,99.3 L306.3,98.6 L304.9,98.8 L298.3,97.6 L297.6,97.1 L295.6,96.9 L293.4,95.9 L292.4,95.9 L291.6,95.3 L290.8,95.3 L290.4,94.8 L289.1,94.4 L287.6,93.3 L286.6,92.9 L286.3,92.3 L285.8,92.1 L284.9,91.1 L284.9,87.4 L285.3,86.4 L285.1,81.4 L285.4,78.3 L285.4,68.4 L285.8,66.4 L285.6,59.3 L285.9,58.3 L285.8,53.3 L286.1,49.8 L285.9,47.8 L286.3,46.8 L286.1,40.8 L286.4,32.1 L288.6,32.1 L289.9,31.8 L291.9,32.1 L308.9,31.9 L312.8,32.3 L314.9,31.9 L314.9,11.8 L305.3,11.6 L305.3,3.6 Z",
  ],
};

export function IntroTrace({ phone, className, style, ref }: { phone?: boolean; className: string; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement> }) {
  const { view, paths } = phone ? PHONE : DESKTOP;
  const id = phone ? "intro-glow-m" : "intro-glow";
  return (
    <div ref={ref} aria-hidden className={className} style={style}>
      <svg viewBox={view} className="intro-trace-svg">
        <defs>
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={phone ? 3.5 : 6} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter={`url(#${id})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {paths.map((d) => (
            <g key={d.slice(0, 12)}>
              <path d={d} pathLength={1} className="intro-trail" />
              <path d={d} pathLength={1} className="intro-head" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
