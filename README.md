# Kalibo & Aklan

An editorial cultural guide to Kalibo and Aklan, with a focus on Ati-Atihan
heritage and piña loom weaving.

## Stack

- Astro static site generation
- Tailwind CSS v4 through the Vite plugin, with custom CSS design tokens
- GSAP for reduced-motion-aware reveal animations

## Routes

| Route | Content |
| --- | --- |
| `/` | Cultural guide landing page |
| `/landmarks` | Place, craft, and heritage themes |
| `/festivals` | Ati-Atihan cultural context |
| `/visit` | Visitor notes and current-information checklist |

This guide intentionally does not publish unverified schedules, site access
details, or travel information. The contact panel is informational only;
no message delivery service or contact address is configured.

## Content data

- `src/data/landmarks.js` holds six landmarks across Kalibo and Aklan.
- `src/data/festivals.js` holds Ati-Atihan, the Piña & Fiber Festival, Bariw,
  and Panagat festival entries.
- `src/data/culture.js` supplies the homepage's editorial story cards.
- `src/data/travel.js` supplies the visitor checklist.

The landmarks, festivals, homepage stories, and visitor checklist are rendered
from these arrays. Official provincial tourism links are included where
available. Festival schedules and site access are intentionally left to current
local or official announcements.

## Media

The supplied photographs are stored as optimized WebP files in
`public/images/`. Below-the-fold images are lazy-loaded; the homepage poster
loads eagerly so the hero remains visible if video is unavailable.
The uploaded Kalibo & Aklan festival emblem is optimized as WebP and appears in
the shared header and footer.

The homepage video streams from the supplied Pinterest pin using HLS where
supported, with its MP4 rendition as a fallback. It is muted and only starts
when reduced motion is not requested. Video playback requires an internet
connection; the local Ati-Atihan poster remains as the static fallback.

## Development

Requires Node.js `>=22.23.4`.

```sh
npm install
npm run dev
npm run build
npm run preview
```

Static routes are generated in `dist/` by `npm run build`.
