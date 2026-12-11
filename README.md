# Kalibo & Aklan

An editorial cultural guide to Kalibo and Aklan, with a focus on Ati-Atihan
heritage and piña loom weaving.

## Stack

- Astro static site generation with a Vercel adapter for the contact endpoint
- Tailwind CSS v4 through the Vite plugin, with custom CSS design tokens
- GSAP and ScrollTrigger for responsive, reduced-motion-aware animations
- Resend for server-side contact email delivery

## Routes

| Route | Content |
| --- | --- |
| `/` | Cultural guide landing page |
| `/landmarks` | Place, craft, and heritage themes |
| `/festivals` | Ati-Atihan cultural context |
| `/visit` | Visitor notes and current-information checklist |

## Main features

- Responsive editorial pages with a persistent light/dark theme preference.
- Structured landmark, festival, heritage, and visitor-guide content.
- Locally stored cultural photography, a shared festival emblem, and a homepage
  video with a static poster fallback.
- GSAP hero introductions, scroll reveals, and a reading progress indicator;
  animation and video playback respect reduced-motion preferences.
- An accessible contact form that sends messages through a server-side Resend
  endpoint. The site does not store submissions.

## Project links

- Live website: <https://kalibo-aklan.vercel.app/>
- GitHub repository: <https://github.com/http-hell/kalibo-aklan>

This guide intentionally does not publish unverified schedules, site access
details, or travel information.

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

## Installation and development

Requires Node.js `>=22.23.4`.

Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` in your local `.env` file and in the
Vercel project environment settings. `RESEND_FROM_EMAIL` is optional and defaults
to Resend's onboarding sender for testing; Resend restricts that sender to your
account's verified recipient. For public production contact, verify a domain with
Resend and set `RESEND_FROM_EMAIL` to an address on that domain. Keep `.env` out
of version control; `.env.example` lists the variable names.

```sh
npm install
npm run dev
npm run build
npm run preview
```

The guide pages are generated statically, while the contact API is deployed as
a Vercel serverless route. Static build assets are generated in `dist/`.
