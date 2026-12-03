// The ten things acts ask for most come first (Wonder: Onboarding Artist Stage); "See all" shows the rest.
const mostAsked = ["main-pa-speakers", "vocal-mic-dynamic", "full-drum-kit", "bass-combo-amp", "guitar-combo-amp", "wedge-monitors", "di-box-passive", "keyboard-stand", "drum-mic-kit", "wash-spot-lighting"];

/** Equipment tags with the most asked-for first, the rest in their original order. */
export function mostAskedFirst<T extends { slug: string }>(rows: readonly T[]): T[] {
  const rank = (slug: string) => (mostAsked.includes(slug) ? mostAsked.indexOf(slug) : 99);
  return [...rows].sort((a, b) => rank(a.slug) - rank(b.slug));
}
