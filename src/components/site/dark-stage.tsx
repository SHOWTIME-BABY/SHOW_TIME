import { StageScene } from "./stage-scene";

type Side = { title: string; text: string };
export type DarkStageCopy = { heading: string; lead: string; play: Side; book: Side; photoAlt: string };

// "Too many stages are dark": the problem, from both sides, on the ink ground
// the lamp section then lights up. The right half is the stage, drawn, which lights up
// as you scroll to it (stage-scene.tsx; it replaced the haze photo, round 2026-12-15-7).
export function DarkStage({ copy }: { copy: DarkStageCopy }) {
  return (
    <section aria-labelledby="dark-heading" className="on-ink bg-brand-ink text-brand-paper">
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
        <div className="flex flex-col gap-10 px-4 py-20 md:px-6 md:py-[160px] lg:pr-16">
          <div data-reveal className="flex flex-col gap-6">
            <h2 id="dark-heading" className="text-[40px] leading-[0.95] font-bold tracking-[-0.03em] text-balance md:text-[60px]">{copy.heading}</h2>
            <p className="max-w-[34ch] text-[22px] leading-[1.3] md:text-[28px]">{copy.lead}</p>
          </div>
          <div data-reveal className="grid gap-8 sm:grid-cols-2">
            {[copy.play, copy.book].map((side) => (
              <div key={side.title} className="flex flex-col gap-3">
                <h3 className="text-[22px] leading-[1.1] font-bold md:text-[24px]">{side.title}</h3>
                <p className="text-[18px] leading-[1.5] text-pretty">{side.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative isolate min-h-[420px] overflow-clip bg-brand-ink md:min-h-[560px] lg:min-h-full">
          <StageScene label={copy.photoAlt} />
        </div>
      </div>
    </section>
  );
}
