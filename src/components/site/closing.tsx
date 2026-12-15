import { ClosingScene } from "./cutout/closing-scene";

// "Question at both edges": two giant lines with the choice held between them, and under the
// choice, a cut-paper room filling up for the night.
export function Closing({ one, two, primary, secondary, or, note }: {
  one: string;
  two: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  or: string;
  note: string;
}) {
  return (
    <section aria-labelledby="closing-heading" className="on-ink flex min-h-[640px] flex-col items-center justify-between bg-brand-ink px-4 pt-8 pb-6 text-brand-paper md:h-dvh md:min-h-[760px]">
      <h2 id="closing-heading" className="sr-only">{`${one} ${two}`}</h2>
      <span aria-hidden className="text-center text-[18vw] leading-none font-bold tracking-[-0.045em] md:text-[clamp(110px,11vw,168px)]">{one}</span>
      <div data-reveal className="flex flex-col items-center gap-4">
        <div className="flex flex-col items-center gap-3 md:flex-row md:gap-10">
          <a href={primary.href} className="flex h-14 w-[72vw] items-center justify-center bg-brand-paper text-[18px] font-bold text-brand-ink transition-transform hover:-translate-y-0.5 md:w-[220px]">
            {primary.label}
          </a>
          <span className="text-[18px] text-brand-paper-soft">{or}</span>
          <a href={secondary.href} className="flex h-14 w-[72vw] items-center justify-center bg-brand-paper-soft text-[18px] font-bold text-brand-ink transition-transform hover:-translate-y-0.5 md:w-[220px]">
            {secondary.label}
          </a>
        </div>
        <p className="text-center text-[16px] text-brand-paper-soft">{note}</p>
      </div>
      {/* The room fills, between the buttons and the last line (review round 2026-12-15-9). */}
      <ClosingScene />
      <span aria-hidden className="text-center text-[18vw] leading-[0.85] font-bold tracking-[-0.045em] md:text-[clamp(110px,11vw,168px)]">{two}</span>
    </section>
  );
}
