"use client";

import { useState } from "react";

type Stage = { title: string; text: string };
type Example = { date: string; title: string; meta: string };

// Steps as tinted panels, dark to light. Desktop: a horizontal accordion of slivers.
// Phone: stacked bars. One stage is open at a time; the first by default.
const tones = [
  "bg-brand-ink text-brand-paper",
  "bg-[color-mix(in_srgb,var(--st-color-brand-ink)_72%,var(--st-color-brand-paper))] text-brand-paper-soft",
  "bg-[color-mix(in_srgb,var(--st-color-brand-ink)_22%,var(--st-color-brand-paper))] text-brand-ink",
  "bg-brand-paper-soft text-brand-ink",
];

export function Stages({ heading, paragraph, stages, example }: { heading: string; paragraph?: string; stages: Stage[]; example?: Example }) {
  const [open, setOpen] = useState(0);
  return (
    <section aria-labelledby="how-heading" className="bg-brand-paper px-4 py-20 md:px-6 md:py-[160px]">
      <div data-reveal className="mx-auto flex max-w-[1392px] flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <h2 id="how-heading" className="text-[40px] leading-[0.95] font-bold tracking-[-0.03em] md:max-w-[600px] md:text-[60px]">{heading}</h2>
        {paragraph ? <p className="text-[18px] leading-[1.5] md:w-[560px] md:text-[20px]">{paragraph}</p> : null}
      </div>

      <div className="mx-auto mt-10 flex max-w-[1392px] flex-col md:mt-16 md:h-[520px] md:flex-row">
        {stages.map((stage, i) => {
          const isOpen = i === open;
          return (
            <div
              key={stage.title}
              className={`relative flex flex-col overflow-hidden transition-[flex-grow] duration-[450ms] ease-out ${tones[i % tones.length]} ${isOpen ? "md:grow-[58]" : "md:grow-[14]"} md:basis-0`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(i)}
                className={`flex w-full items-center px-5 text-left font-bold md:px-10 ${isOpen ? "pt-6 text-[24px] md:pt-10 md:text-[40px] md:leading-none md:tracking-[-0.02em]" : "h-16 text-[18px] md:absolute md:inset-0 md:h-auto md:items-end md:p-6"}`}
              >
                <span className={isOpen ? "" : "md:origin-bottom-left md:-rotate-90 md:translate-x-[30px] md:whitespace-nowrap md:text-[22px]"}>
                  {stage.title}
                </span>
              </button>
              {isOpen ? (
                <div className="flex flex-1 flex-col justify-end gap-6 px-5 pt-3 pb-6 md:flex-row md:items-end md:justify-between md:px-10 md:pb-10">
                  <p className="max-w-[36ch] text-[17px] leading-[1.5] md:text-[18px]">{stage.text}</p>
                  {example && i === 0 ? (
                    <div className="flex w-full flex-col gap-2 bg-brand-paper p-4 text-brand-ink md:w-[280px] md:shrink-0">
                      <span className="text-[15px] font-semibold">{example.date}</span>
                      <span className="text-[24px] leading-tight font-bold">{example.title}</span>
                      <span className="text-[15px]">{example.meta}</span>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
