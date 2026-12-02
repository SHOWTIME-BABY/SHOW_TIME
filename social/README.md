# Social assets

Generates Showtime's posts for Instagram, TikTok and LinkedIn from a weekly sheet. The strategy (platforms, pillars, rhythm, rules) is `docs/social-strategy.md`; this folder is how it's made.

```bash
node social/render.mjs social/posts/2026-w50.yaml             # check, render, review page
node social/render.mjs social/posts/2026-w50.yaml --check     # copy check only
node social/render.mjs social/posts/2026-w50.yaml --no-video  # skip the MP4s (fast)
node social/render.mjs social/posts/2026-w50.yaml --only w50-thu-reel
```

Output goes to `social/out/<week>/` (git-ignored): one folder per platform (`instagram/`, `tiktok/`, `linkedin/`) with each post’s images, PDF or MP4 and its caption file, plus `index.html` to review the whole week. Nothing is posted automatically: Mía reviews, then posts by hand.

Needs Playwright's Chromium (already used by Storybook tests) and ffmpeg for videos (`brew install ffmpeg`). Fonts load from Google Fonts, so rendering needs a connection.

## The weekly run

Every Thursday at 10:00 a scheduled task on this Mac drafts the next week's sheet in `social/posts/`, runs the check and the render, and reports with the review page. Mía edits the sheet, renders again if needed, and posts.

## The sheet

One YAML file per ISO week, `social/posts/<year>-w<nn>.yaml`:

```yaml
week: 2026-w50
posts:
  - id: w50-tue-hello          # unique, becomes the output folder
    title: Who we are          # for the review page
    date: 2026-12-08
    time: "12:30"              # Paris time
    posted: 2026-12-08         # optional: once it is live (shown on the review page)
    platforms: [instagram]     # instagram, tiktok (video only), linkedin
    pillar: ouvre              # nuits · lieux · scene · ouvre (strategy §3)
    audience: both             # artist (tu) · venue (vous) · both (on)
    lang: fr                   # the image's language; one language per piece
    template: lockup           # see below
    tone: paper                # paper (pink) or ink
    label: Pour les salles et bars  # small line at the top (optional)
    headline: …
    body: …                    # optional
    link: showtime.baby/?ref=ig   # must carry ?ref= (strategy §6)
    captions:
      instagram: |             # French, then a line "EN", then the English
      linkedin: |
      tiktok: |
```

### Templates

| `template` | What it makes | Extra fields |
| --- | --- | --- |
| `quote` | A big line of text, label at the top, mark and tagline at the bottom | `headline`, `body` |
| `text` | Heading and paragraph (carousel inner slides) | `headline`, `body` |
| `photo` | A Safe and Sound photo framed on pink or ink, a line under it, the credit | `photo` (name in `public/photos/`, no extension), `focus` (CSS object-position, optional) |
| `call` | A night shown like a Call | `call: { day, time, venue, city, wanted, genres, pay, example, confirmed_by }` |
| `lockup` | The logo with the tagline and a line under it | `headline` |
| `carousel` | Up to 10 slides; Instagram PNGs, LinkedIn PDF, a Story of the cover | `slides:` each with `kind` (one of the templates above) and its fields |
| `video` | 1080×1920 MP4 for Reels and TikTok, silent, plus a cover | `scenes:` (below), `cover_at` (seconds, default the end) |

Instagram posts also get a 9:16 Story version to reshare them.

Video scenes, in order:

- `intro: true`: the lights (cans appear, light up, flicker, the pink floods, the name and tagline land), 3.2 s.
- `photos: [{ photo, text, focus }]`: 1.9 s each, slow push-in, credit under the line.
- `words: "…"` with `tone`: the line builds word by word.
- `end: true` (or a line of text): the lockup with the tagline and showtime.baby, 2.4 s.

No one films anything (decided 1 Dec 2026). Videos are silent: add a track from the platform's music library when posting.

## The copy check

`lib/check.mjs` runs before anything renders. Errors block the post; warnings are for Mía to judge. It checks the rules from `VOICE.md` and `GUIDELINES.md`:

- "artist", never "act"; never "users"; no hype, rating or "exposure" words; no fire imagery in English or French (« Pleins feux. » is the exception); never "small venues".
- « les salles et bars » for venues in general (« le lieu » for one venue only).
- No "marketplace", "platform" or "perfect match"; artists apply (*postuler*), they don't "answer" (a warning, since the manifesto quotes "répondent"); *les balances* for the soundcheck.
- No em dashes; curly quotes; one exclamation mark at most; one emoji at most.
- French address: *tu* in artist posts, *vous* in venue posts, neither in posts for both.
- Real venue names only for Le Truskel and La Dame de Canton, and only with `confirmed_by`; any other venue needs `example: true` (the image shows « Exemple »).
- Only the Safe and Sound photos, credited in every caption.
- A caption per platform, within its length and hashtag limits, an English line on Instagram, a link with `?ref=`.

## Where the rules come from

Colours, tagline, partners, photos and sizes are in `lib/brand.mjs`. When `GUIDELINES.md` or `VOICE.md` changes, change them there first, then here.
