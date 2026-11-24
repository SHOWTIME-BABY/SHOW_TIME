// genre_tags as seeded in 20261123170000_genre_tags_seed.sql, for dev previews and stories
// until the screens query Supabase. Generated from that migration: keep in sync.

export type GenreTagRow = { slug: string; label_en: string; label_fr: string };

export const genreTags: GenreTagRow[] = [
  { slug: "rock", label_en: "Rock", label_fr: "Rock" },
  { slug: "indie", label_en: "Indie", label_fr: "Indé" },
  { slug: "pop", label_en: "Pop", label_fr: "Pop" },
  { slug: "punk", label_en: "Punk", label_fr: "Punk" },
  { slug: "garage", label_en: "Garage", label_fr: "Garage" },
  { slug: "post-punk", label_en: "Post-punk", label_fr: "Post-punk" },
  { slug: "metal", label_en: "Metal", label_fr: "Métal" },
  { slug: "folk", label_en: "Folk", label_fr: "Folk" },
  { slug: "acoustic", label_en: "Acoustic", label_fr: "Acoustique" },
  { slug: "singer-songwriter", label_en: "Singer-songwriter", label_fr: "Chanson" },
  { slug: "jazz", label_en: "Jazz", label_fr: "Jazz" },
  { slug: "blues", label_en: "Blues", label_fr: "Blues" },
  { slug: "soul-funk", label_en: "Soul / Funk", label_fr: "Soul / Funk" },
  { slug: "hip-hop", label_en: "Hip-hop / Rap", label_fr: "Hip-hop / Rap" },
  { slug: "electronic", label_en: "Electronic", label_fr: "Électro" },
  { slug: "experimental", label_en: "Experimental", label_fr: "Expérimental" },
  { slug: "world", label_en: "World", label_fr: "Musiques du monde" },
  { slug: "reggae", label_en: "Reggae", label_fr: "Reggae" },
  { slug: "country", label_en: "Country", label_fr: "Country" },
  { slug: "classical", label_en: "Classical", label_fr: "Classique" },
];
