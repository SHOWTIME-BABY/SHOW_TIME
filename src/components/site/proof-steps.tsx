import type { Locale } from "@/i18n/config";
import { Spotlight, type SpotlightKind } from "./spotlight";
import { ProofFilm } from "./proof-film";

type Step = { title: string; text: string; caption: string; piece: SpotlightKind };
export type ProofCopy = { heading: string; paragraph: string; lang: Locale; steps: Step[] };

// "From a free Thursday to showtime": the steps of a booking, each proved by
// the pieces of the app that do it. Text and figure swap sides from one step to the next.
// With `film` (home page), wide screens with motion on get the steps as one film instead
// (proof-film.tsx; globals.css swaps .proof-tiles for .proof-film).
export function ProofSteps({ copy, film = false }: { copy: ProofCopy; film?: boolean }) {
  return (
    <section aria-labelledby="proof-heading" className={film ? "proof-has-film relative" : "relative"}>
      {film && <ProofFilm copy={copy} />}
      <div className="proof-tiles relative bg-brand-paper px-4 pb-20 md:px-6 md:pb-[160px]">
      {/* The spotlight (globals.css .proof-intro): the section comes up dark, then a pink circle
          opens behind the heading, pinned in the middle, holds, and fills the screen.
          Without scroll animations it is a plain heading on pink. */}
      <div className="proof-intro -mx-4 px-4 pt-20 md:-mx-6 md:px-6 md:pt-[160px]">
        <div className="proof-intro-inner mx-auto flex max-w-[880px] flex-col items-center gap-6 text-center">
          <h2 id="proof-heading" className="text-[36px] leading-[0.95] font-bold tracking-[-0.03em] text-balance md:text-[60px]">{copy.heading}</h2>
          <p className="max-w-[560px] text-[18px] leading-[1.5] text-balance md:text-[20px]">{copy.paragraph}</p>
        </div>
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
      </div>
    </section>
  );
}
