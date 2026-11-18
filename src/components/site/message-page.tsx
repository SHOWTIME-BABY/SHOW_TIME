import Link from "next/link";

// A plain full-screen message on pink, for confirm / unsubscribe results.
export function MessagePage({ title, body, backHref, backLabel }: { title: string; body: string; backHref: string; backLabel: string }) {
  return (
    <main className="flex min-h-dvh flex-col justify-between bg-brand-paper px-4 py-6 text-brand-ink md:px-6">
      <Link href={backHref} className="text-[56px] leading-[0.81] font-bold tracking-[-0.03em]">
        <span className="block">show</span>
        <span className="block pl-[0.06em]">time</span>
      </Link>
      <div className="flex max-w-[720px] flex-col gap-6 py-16">
        <h1 className="text-[44px] leading-[0.95] font-bold tracking-[-0.03em] md:text-[72px]">{title}</h1>
        <p className="text-[19px] leading-[1.5] md:text-[22px]">{body}</p>
        <Link href={backHref} className="inline-flex h-14 w-fit items-center bg-brand-ink px-7 text-[18px] font-bold text-brand-paper">
          {backLabel}
        </Link>
      </div>
      <span className="text-[15px]">hello@showtime.baby</span>
    </main>
  );
}
