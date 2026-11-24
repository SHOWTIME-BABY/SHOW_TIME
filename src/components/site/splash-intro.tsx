"use client";

// Splash intro, draft (preview at /dev/splash). Lines of light run round the two
// cans and their yokes, the cans appear, their lenses flicker on, the beams cross,
// then the stage turns pink and the name comes up.
// Artwork: public/brand/splash/ (all layers share one 1200 × 1226 frame).
// Outlines: the outer edge of the artwork's alpha, smoothed and simplified.

const W = 1200;
const H = 1226;

// Outer edge of each yoke + can, traced as one shape (nothing drawn inside it).
// The yoke follows its pink part only (thin bar + stem), the part that shows on the dark stage.
const TRACES: { d: string; delay: number; run: number }[] = [
  { d: "M101,11 L182,11 L182,17 L139,17 L139,88 L170,67 L175,68 L284,215 L290,226 L286,239 L280,250 L268,265 L253,281 L219,308 L187,329 L166,339 L143,348 L122,351 L114,349 L2,186 L133,93 L133,17 L101,17Z", delay: 300, run: 1500 },
  { d: "M1023,11 L1104,11 L1104,17 L1072,17 L1072,92 L1199,183 L1198,195 L1099,339 L1094,347 L1089,350 L1071,350 L1036,337 L1009,323 L974,298 L943,270 L926,249 L917,229 L918,222 L1032,67 L1035,66 L1066,88 L1066,17 L1023,17Z", delay: 300, run: 1500 },
];

export function SplashIntro({ onDone }: { onDone?: () => void }) {
  return (
    <div
      className="st-splash relative flex h-full w-full items-center justify-center overflow-hidden bg-brand-ink"
      onAnimationEnd={(e) => {
        if (e.animationName === "st-splash-done") onDone?.();
      }}
    >
      <style>{CSS}</style>
      <div aria-hidden className="st-splash-pink absolute inset-0 bg-brand-paper" />

      <div className="relative w-[min(88vw,520px)]" style={{ aspectRatio: `${W} / ${H}` }}>
        {/* Beams and stage, then the gear on top. */}
        <img src="/brand/splash/stage.png" alt="" className="st-splash-beams absolute inset-0 h-full w-full" />
        <img src="/brand/splash/yoke-left.png" alt="" className="st-splash-gear absolute inset-0 h-full w-full" />
        <img src="/brand/splash/yoke-right.png" alt="" className="st-splash-gear absolute inset-0 h-full w-full" />
        <img src="/brand/splash/can-left-off.png" alt="" className="st-splash-gear absolute inset-0 h-full w-full" />
        <img src="/brand/splash/can-right-off.png" alt="" className="st-splash-gear absolute inset-0 h-full w-full" />
        <img src="/brand/splash/can-left-on.png" alt="" className="st-splash-lens absolute inset-0 h-full w-full" />
        <img src="/brand/splash/can-right-on.png" alt="" className="st-splash-lens absolute inset-0 h-full w-full" style={{ animationDelay: "2380ms" }} />

        {/* The light that draws the outlines. */}
        <svg viewBox={`0 0 ${W} ${H}`} className="st-splash-lines absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <defs>
            <filter id="st-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g filter="url(#st-glow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {TRACES.map((t, i) => (
              <g key={i}>
                <path d={t.d} pathLength={1} className="st-trail" style={{ animationDelay: `${t.delay}ms`, animationDuration: `${t.run}ms` }} />
                <path d={t.d} pathLength={1} className="st-head" style={{ animationDelay: `${t.delay}ms`, animationDuration: `${t.run}ms` }} />
              </g>
            ))}
          </g>
        </svg>

        <p className="st-splash-name absolute inset-x-0 top-[34%] flex flex-col items-center text-[clamp(96px,30vw,156px)] leading-[0.8] font-bold tracking-[-0.045em] text-brand-ink">
          <span>show</span>
          <span>time</span>
        </p>
      </div>
    </div>
  );
}

// Timeline (ms): 300–1800 outlines traced ·
// 1900 gear appears, lines fade · 2300 lenses flicker on · 2700 beams flicker in ·
// 3900 stage turns pink, name up · 5200 done.
const CSS = `
.st-splash .st-trail, .st-splash .st-head { stroke-dasharray: 1 1; animation-fill-mode: both; animation-timing-function: cubic-bezier(.55,.1,.35,1); }
.st-splash .st-trail { stroke: var(--st-color-brand-paper); stroke-width: 5; stroke-dashoffset: 1; animation-name: st-draw; }
.st-splash .st-head { stroke: #fff6fb; stroke-width: 9; stroke-dasharray: .07 .93; stroke-dashoffset: .07; opacity: 0; animation-name: st-run; }
@keyframes st-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes st-run {
  0% { stroke-dashoffset: .07; opacity: 0; }
  8% { opacity: 1; }
  90% { opacity: 1; }
  100% { stroke-dashoffset: -.93; opacity: 0; }
}
.st-splash-lines { animation: st-lines 700ms 1850ms ease-out both; }
@keyframes st-lines {
  0% { opacity: 1; filter: brightness(1); }
  25% { opacity: 1; filter: brightness(1.8); }
  100% { opacity: 0; filter: brightness(1); }
}
.st-splash-gear { opacity: 0; animation: st-in 450ms 1900ms ease-out both; }
@keyframes st-in { from { opacity: 0; } to { opacity: 1; } }
.st-splash-lens { opacity: 0; animation: st-flicker 700ms 2300ms linear both; }
.st-splash-beams { opacity: 0; clip-path: inset(17.6% 0 0 0); animation: st-flicker 1000ms 2700ms linear both, st-fade 600ms 3900ms ease-out forwards; }
@keyframes st-flicker {
  0% { opacity: 0; } 10% { opacity: .9; } 16% { opacity: .1; } 30% { opacity: .75; }
  36% { opacity: .2; } 55% { opacity: 1; } 62% { opacity: .55; } 100% { opacity: 1; }
}
@keyframes st-fade { to { opacity: 0; } }
.st-splash-pink { opacity: 0; animation: st-in 350ms 3900ms ease-out both; }
.st-splash-name { opacity: 0; animation: st-in 350ms 4000ms ease-out both; }
.st-splash { animation: st-splash-done 1ms 5200ms both; }
@keyframes st-splash-done { from { --st-done: 0; } to { --st-done: 1; } }
@media (prefers-reduced-motion: reduce) {
  .st-splash *, .st-splash { animation-duration: 1ms !important; animation-delay: 0ms !important; }
  .st-splash-lines { display: none; }
}
`;
