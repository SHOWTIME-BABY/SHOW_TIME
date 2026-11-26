import type { Locale } from "@/i18n/config";
import { Spotlight, type SpotlightKind } from "./spotlight";

type Step = { title: string; text: string; caption: string; piece: SpotlightKind };
export type ProofCopy = { heading: string; paragraph: string; lang: Locale; steps: Step[] };

// "From a free Thursday to showtime": the steps of a booking, each proved by
// the pieces of the app that do it. Text and figure swap sides from one step to the next.
export function ProofSteps({ copy }: { copy: ProofCopy }) {
  return (
    <section aria-labelledby="proof-heading" className="bg-brand-paper px-4 py-20 md:px-6 md:py-[160px]">
      <div data-reveal className="mx-auto flex max-w-[1392px] flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 id="proof-heading" className="text-[36px] leading-[0.95] font-bold tracking-[-0.03em] text-balance md:max-w-[680px] md:text-[60px]">{copy.heading}</h2>
        <p className="text-[18px] leading-[1.5] md:w-[520px] md:text-[20px]">{copy.paragraph}</p>
      </div>

      <ol className="mx-auto mt-16 flex max-w-[1392px] flex-col gap-24 md:mt-[120px] md:gap-[160px]">
        {copy.steps.map((step, i) => {
          const textCols = i % 2 ? "lg:order-2 lg:col-span-5 lg:col-start-8" : "lg:col-span-5";
          const figureCols = i % 2 ? "lg:order-1 lg:col-span-6 lg:col-start-1" : "lg:col-span-6 lg:col-start-7";
          return (
          <li key={step.title} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
            <div data-reveal className={`flex flex-col gap-4 ${textCols}`}>
              <h3 className="max-w-[16ch] text-[28px] leading-[1.05] font-bold tracking-[-0.02em] text-balance md:max-w-none md:text-[40px] lg:max-w-[16ch]">{step.title}</h3>
              <p className="text-[18px] leading-[1.5] text-pretty md:text-[20px]">{step.text}</p>
            </div>
            <div data-reveal className={figureCols}>
              <figure className="flex flex-col gap-4">
                <Spotlight kind={step.piece} lang={copy.lang} />
                <figcaption className="text-[15px] leading-[1.4] font-semibold">{step.caption}</figcaption>
              </figure>
            </div>
          </li>
          );
        })}
      </ol>
    </section>
  );
}
