import Image from "next/image";

// focus: where to crop a desktop screen on phones (0–100, left to right).
type Screen = { src: string; alt: string; kind: "desktop" | "phone"; focus?: number };
type Step = { title: string; text: string; caption: string; screens: Screen[] };
export type ProofCopy = { heading: string; paragraph: string; steps: Step[] };

function Desktop({ s, className = "" }: { s: Screen; className?: string }) {
  return (
    <div data-ui className={`rounded-[14px] bg-brand-ink p-[6px] ${className}`}>
      <Image src={s.src} alt={s.alt} width={2880} height={1800} sizes="60vw" className="w-full rounded-[9px] max-md:hidden" />
      {/* Phones: a full desktop screen would be unreadable, so show the part that proves the step, near full size. */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-[9px] md:hidden">
        <Image src={s.src} alt={s.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: `${s.focus ?? 50}% 0%` }} />
      </div>
    </div>
  );
}

function Phone({ s, className = "" }: { s: Screen; className?: string }) {
  return (
    <div data-ui className={`rounded-[38px] bg-brand-ink p-[6px] ${className}`}>
      <Image src={s.src} alt={s.alt} width={780} height={1688} sizes="280px" className="w-full rounded-[32px]" />
    </div>
  );
}

// One figure per step, built from real app screens: a desktop screen, a phone,
// a desktop with a phone over its corner, or two phones side by side.
function Figure({ screens }: { screens: Screen[] }) {
  const desktops = screens.filter((s) => s.kind === "desktop");
  const phones = screens.filter((s) => s.kind === "phone");
  if (desktops.length && phones.length) {
    return (
      <div className="relative pb-[18%] md:pb-[12%]">
        <Desktop s={desktops[0]} className="w-[88%]" />
        <Phone s={phones[0]} className="absolute right-0 bottom-0 w-[34%] md:w-[30%]" />
      </div>
    );
  }
  if (phones.length > 1) {
    return (
      <div className="flex items-start justify-center gap-4 md:gap-8">
        <Phone s={phones[0]} className="w-[48%] max-w-[320px]" />
        <Phone s={phones[1]} className="mt-[12%] w-[48%] max-w-[320px]" />
      </div>
    );
  }
  return desktops.length ? <Desktop s={desktops[0]} /> : <Phone s={phones[0]} className="mx-auto max-w-[320px]" />;
}

// "From a free Thursday to showtime": the steps of a booking, each proved by
// the screen that does it. Text and figure swap sides from one step to the next.
export function ProofSteps({ copy }: { copy: ProofCopy }) {
  return (
    <section aria-labelledby="proof-heading" className="bg-brand-paper px-4 py-20 md:px-6 md:py-[160px]">
      <div data-reveal className="mx-auto flex max-w-[1392px] flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 id="proof-heading" className="text-[36px] leading-[0.95] font-bold tracking-[-0.03em] text-balance md:max-w-[680px] md:text-[60px]">{copy.heading}</h2>
        <p className="text-[18px] leading-[1.5] md:w-[520px] md:text-[20px]">{copy.paragraph}</p>
      </div>

      <ol className="mx-auto mt-16 flex max-w-[1392px] flex-col gap-24 md:mt-[120px] md:gap-[160px]">
        {copy.steps.map((step, i) => {
          // A lone phone is narrow: pull it next to its text instead of
          // centring it in a wide column with empty ground on both sides.
          const lone = step.screens.length === 1 && step.screens[0].kind === "phone";
          const textCols = lone ? (i % 2 ? "lg:order-2 lg:col-span-5 lg:col-start-7" : "lg:col-span-5 lg:col-start-2") : i % 2 ? "lg:order-2 lg:col-span-4 lg:col-start-9" : "lg:col-span-4";
          const figureCols = lone ? (i % 2 ? "lg:order-1 lg:col-span-4 lg:col-start-2" : "lg:col-span-4 lg:col-start-8") : i % 2 ? "lg:order-1 lg:col-span-7 lg:col-start-1" : "lg:col-span-7 lg:col-start-6";
          return (
          <li key={step.title} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
            <div data-reveal className={`flex flex-col gap-4 ${textCols}`}>
              <h3 className="max-w-[16ch] text-[28px] leading-[1.05] font-bold tracking-[-0.02em] text-balance md:max-w-none md:text-[40px] lg:max-w-[16ch]">{step.title}</h3>
              <p className="text-[18px] leading-[1.5] text-pretty md:text-[20px]">{step.text}</p>
            </div>
            <div data-reveal className={figureCols}>
              <figure className="flex flex-col gap-4">
                <Figure screens={step.screens} />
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
