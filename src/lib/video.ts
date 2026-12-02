// Video links on artist profiles (video_links): YouTube or Vimeo, played on the provider's site.

export type VideoLink = { provider: "youtube" | "vimeo"; url: string; title?: string };

export const videoProviders = { youtube: "YouTube", vimeo: "Vimeo" } as const;

// YouTube serves a still for any video id; Vimeo needs an API call, so it gets the plain tile until
// the server stores a thumbnail with the link.
export function videoThumbnail(video: VideoLink) {
  if (video.provider !== "youtube") return undefined;
  const id = video.url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1];
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined;
}
