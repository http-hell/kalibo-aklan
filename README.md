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

## Development

Requires Node.js `>=22.23.4`.

```sh
npm install
npm run dev
npm run build
npm run preview
```

Static routes are generated in `dist/` by `npm run build`.
