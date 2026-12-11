# Lantern Social

A fictional social media marketing agency website — single-page React app with
case-study routing, animated pricing, a multi-step contact form, and a
command palette, built on a strict five-colour palette
(`#04151F #183A37 #EFD6AC #C44900 #432534`).

## Run it

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build (tsc strict + vite)
npm test           # 17 tests (pricing math, filtering, validation, UI)
npx tsc --noEmit   # type check
```

## Stack

React 19 + Vite + TypeScript (strict) + Tailwind CSS v4. No component or
animation libraries — all motion (scroll reveals, counters, magnetic buttons,
custom cursor, theme wipe, modal transitions) is hand-written. Icons are inline
SVG; fonts are system stacks.

## Highlights

- **Work section:** category filter + featured sort with live count, case detail
  modal at `/work/<slug>` (focus-trapped, Back-button restores filter + scroll).
- **Pricing:** monthly/quarterly toggle with exact rounding
  (quarterly per-month = round(monthly × 0.85)) and animated prices.
- **Contact form:** 3 validated steps, draft autosaved to `localStorage`,
  success reference (`LS-XXXXXX`).
- **Command palette:** `Ctrl/Cmd+K` fuzzy search over sections and cases.
- **Accessibility:** skip link, visible focus rings, AA body contrast in both
  themes, `prefers-reduced-motion` honoured everywhere.

Build notes and known gaps: see [NOTES.md](./NOTES.md).
