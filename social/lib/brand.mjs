// Brand constants for social posts. Source of truth: design-system/brand/GUIDELINES.md
// (colour, type, tagline) and VOICE.md (words). Change them there first, then here.

export const COLOURS = { paper: "#e682b8", paperSoft: "#eea8cd", ink: "#2b2929" };

// GUIDELINES.md §6, decided 1 Dec 2026. One language per piece.
export const TAGLINE = { en: "Lights up.", fr: "Pleins feux." };

// The only real venue names we may use (partners). Any other venue is invented
// and the post must say `example: true`.
export const PARTNERS = ["Le Truskel", "La Dame de Canton"];

// Photos by Safe and Sound (public/photos/). Credit them on every post that uses one.
// at-the-mic and bass-in-the-haze are Pexels photos kept for app sample data: not for social.
export const PHOTOS = [
  "drums-backlit",
  "guitar-and-pedals",
  "guitar-close",
  "keys-in-red",
  "pedalboard-setlist",
  "pedals-before-the-set",
  "red-guitar-purple",
  "stage-mic",
];
export const PHOTO_CREDIT = { fr: "Photo : Safe and Sound", en: "Photo: Safe and Sound" };

// Output sizes per platform and format (px).
export const SIZES = {
  feed: [1080, 1350], // Instagram feed and carousels, LinkedIn posts and PDF carousels
  story: [1080, 1920], // Instagram Stories
  video: [1080, 1920], // Reels and TikTok
};

// Reels and TikTok cover the bottom and the right edge with their buttons: keep text out.
export const VIDEO_SAFE = { top: 150, right: 140, bottom: 420, left: 80 };
// Stories: the top bar and the reply bar.
export const STORY_SAFE = { top: 220, bottom: 260 };

export const PILLARS = {
  nuits: { fr: "Les soirs", en: "The nights" },
  lieux: { fr: "Pour les salles et bars", en: "For venues" },
  scene: { fr: "Côté scène", en: "On stage" },
  ouvre: { fr: "On ouvre la scène", en: "Opening the stage" },
};

export const CAPTION_LIMITS = { instagram: 2200, tiktok: 4000, linkedin: 3000 };
export const MAX_HASHTAGS = { instagram: 5, tiktok: 5, linkedin: 3 };
