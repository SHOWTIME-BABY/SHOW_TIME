"use client";

import { useState } from "react";
import { CheckIcon, DownloadIcon, ExternalLinkIcon, MailQuestionIcon, PlayIcon, SendIcon } from "lucide-react";
import type { VenueGigCopy } from "@/i18n/app/venue-gig";
import { Button } from "@/components/ui/button";
import { videoProviders, videoThumbnail, type VideoLink } from "@/lib/video";

/** What the act's profile holds for announcing the night (bio, photos, links, videos). */
export type ActKit = {
  bio?: string;
  photos: string[];
  links: { platform: string; url: string }[];
  videos: VideoLink[];
  /** The venue already asked for what's missing (ISO date), so the button doesn't ask twice. */
  requestedOn?: string;
};

export type KitItem = "bio" | "photos" | "links";

/** Bio, photos and links are what venues post (research §5); videos are a bonus. */
export function missingFromKit(kit: ActKit): KitItem[] {
  return [!kit.bio?.trim() && "bio", !kit.photos.length && "photos", !kit.links.length && "links"].filter(Boolean) as KitItem[];
}

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

type CommKitProps = {
  id: string;
  name: string;
  kit: ActKit;
  copy: VenueGigCopy["kit"];
  list: (items: string[]) => string;
  onDownload?: () => void;
  /** Sends `message` in the act's thread, asking them to add what's missing to their profile. */
  onRequest?: (message: string) => void;
  /** Review round 2026-12-15-1: a send icon on « Demander à … » instead of the envelope with a question mark. */
  sendIcon?: boolean;
};

// One confirmed act's comm kit, opened from its row in the running order (review 2026-12-02-1,
// option A: per act, so a missing piece shows on the act it belongs to). Venues used to send a form
// after confirming to collect all this (venue interviews, docs/research/insights.md §5); the
// profile already holds it. When something is missing, the venue asks the act in one tap: a
// message in their thread, never a form.
export function CommKit({ id, name, kit, copy: t, list, onDownload, onRequest, sendIcon = false }: CommKitProps) {
  const missing = missingFromKit(kit);
  const [requested, setRequested] = useState(!!kit.requestedOn);
  const missingLabels = missing.map((item) => t.items[item]);

  return (
    <div id={id} className="flex flex-col gap-md rounded-card border bg-background p-3">
      {kit.bio ? <p className="text-body leading-relaxed">{kit.bio}</p> : null}

      {kit.videos.length || kit.photos.length ? (
        <ul aria-label={t.media} className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {kit.videos.map((video) => (
            <li key={video.url + video.title} className="flex-none">
              <a
                href={video.url}
                target="_blank"
                rel="noreferrer"
                className="relative flex aspect-video h-20 items-center justify-center overflow-hidden rounded-sm bg-secondary outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {videoThumbnail(video) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={videoThumbnail(video)} alt="" className="absolute inset-0 size-full object-cover" />
                ) : null}
                <PlayIcon aria-hidden className="relative size-4 fill-current" />
                <span className="sr-only">{fill(t.watch, { provider: videoProviders[video.provider] })}</span>
              </a>
            </li>
          ))}
          {kit.photos.map((src) => (
            <li key={src} className="flex-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-20 rounded-sm object-cover" />
            </li>
          ))}
        </ul>
      ) : null}

      {kit.links.length ? (
        <ul aria-label={t.items.links} className="flex flex-wrap gap-2">
          {kit.links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer" className="flex h-8 items-center gap-1.5 rounded-full border px-3 text-label outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50">
                {link.platform}
                <ExternalLinkIcon aria-hidden className="size-3" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      {missing.length ? (
        <div className="flex flex-col gap-sm rounded-sm bg-warning/10 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-label">{fill(t.missing, { items: list(missingLabels) })}</p>
          {requested ? (
            <p className="flex items-center gap-1.5 text-label text-muted-foreground" role="status">
              <CheckIcon aria-hidden className="size-4 text-success" />
              {fill(t.requested, { name })}
            </p>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={() => {
                setRequested(true);
                onRequest?.(fill(t.requestMessage, { items: list(missingLabels) }));
              }}
            >
              {sendIcon ? <SendIcon aria-hidden /> : <MailQuestionIcon aria-hidden />}
              {fill(t.request, { name })}
            </Button>
          )}
        </div>
      ) : (
        <p className="text-label text-muted-foreground">{t.complete}</p>
      )}

      {kit.bio || kit.photos.length ? (
        <Button size="sm" className="w-fit" onClick={onDownload}>
          <DownloadIcon aria-hidden />
          {t.download}
        </Button>
      ) : null}
    </div>
  );
}
