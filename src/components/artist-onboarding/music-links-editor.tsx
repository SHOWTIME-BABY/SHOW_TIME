"use client";

import { PlayIcon, PlusIcon, XIcon } from "lucide-react";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, fieldIds } from "@/components/showtime/field";

export type MusicProvider = "spotify" | "soundcloud" | "bandcamp" | "youtube" | "vimeo";
export const musicProviders: Record<MusicProvider, string> = { spotify: "Spotify", soundcloud: "SoundCloud", bandcamp: "Bandcamp", youtube: "YouTube", vimeo: "Vimeo" };
/** Video sites go to artist_profiles.video_links, the rest to music_embeds. */
export const isVideo = (provider: MusicProvider) => provider === "youtube" || provider === "vimeo";

/** "open.spotify.com/track/…" → spotify; null when it isn't a link we can play. */
export function musicProvider(link: string): MusicProvider | null {
  const text = link.trim().toLowerCase();
  if (text.includes("spotify.com") || text.startsWith("spotify:")) return "spotify";
  if (text.includes("soundcloud.com")) return "soundcloud";
  if (text.includes("bandcamp.com")) return "bandcamp";
  if (text.includes("youtube.com") || text.includes("youtu.be")) return "youtube";
  if (text.includes("vimeo.com")) return "vimeo";
  return null;
}

/** The links that are playable, with https:// added to bare ones. */
export function playableLinks(links: string[]) {
  return links
    .map((url) => ({ url: url.trim(), provider: musicProvider(url) }))
    .filter((m): m is { url: string; provider: MusicProvider } => !!m.url && !!m.provider)
    .map((m) => ({ provider: m.provider, url: m.url.startsWith("http") ? m.url : `https://${m.url}` }));
}

// Music links, one field each, with a "Found" row once we recognise the provider (benchmark
// artists.md §1: rows with the provider's name, like Shazam; no player of our own). Onboarding and
// the profile editor. The track's title comes from the provider once saved (server side).
export function MusicLinksEditor({ copy: t, links, onChange, idPrefix = "music" }: { copy: ArtistOnboardingCopy["music"]; links: string[]; onChange: (links: string[]) => void; idPrefix?: string }) {
  return (
    <div className="flex flex-col gap-md">
      {links.map((link, i) => {
        const provider = musicProvider(link);
        const id = `${idPrefix}-${i}`;
        return (
          <div key={i} className="flex flex-col gap-sm">
            <div className="flex items-end gap-sm">
              <Field label={t.label} htmlFor={id} error={link.trim() && !provider ? t.unknown : undefined} className="flex-1">
                <Input id={id} type="url" inputMode="url" placeholder={t.placeholder} value={link} onChange={(e) => onChange(links.map((l, j) => (j === i ? e.target.value : l)))} aria-invalid={!!link.trim() && !provider} aria-describedby={fieldIds(id).message} />
              </Field>
              {links.length > 1 ? (
                <Button variant="ghost" size="icon" aria-label={t.remove} onClick={() => onChange(links.filter((_, j) => j !== i))}>
                  <XIcon aria-hidden />
                </Button>
              ) : null}
            </div>
            {provider ? (
              <div className="flex items-center gap-sm rounded-card bg-card px-inset-md py-3">
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <PlayIcon className="size-4 fill-current" />
                </span>
                <span className="flex-1 text-body">{t.link.replace("{provider}", musicProviders[provider])}</span>
                <span className="text-caption font-title text-primary">{t.found}</span>
              </div>
            ) : null}
          </div>
        );
      })}
      <Button variant="link" className="w-fit px-0 text-primary" onClick={() => onChange([...links, ""])}>
        <PlusIcon aria-hidden />
        {t.addAnother}
      </Button>
    </div>
  );
}
