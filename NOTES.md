# NOTES — Lantern Social attempt (Muse Ember 1.1 Free)

## Run it

```bash
cd app
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build (tsc strict + vite)
npm test           # 17 tests
npx tsc --noEmit   # type check
```

## Finished

**Tier 1 — Core (complete).**
Sticky header with scrollspy (`aria-current`), mobile menu (Escape closes, focus
returns), hero with split-word H1, seamless pausable marquee, 6 service cards +
4-step process + stats band, work grid with category filter / featured sort /
live count / empty state + reset, case modal (focus trap, Escape, scroll lock,
focus return) routed at `/work/<slug>` via History API with Back restoring
filter + scroll, pricing toggle with exact quarterly math
($1,233 / $2,465 / $4,590 per month; $3,699 / $7,395 / $13,770 billed) formatted
via `Intl.NumberFormat`, testimonial carousel (wrap-around, dots, arrow keys,
index), single-open FAQ accordion, 3-step contact form (per-step validation with
specific messages and focus-to-first-error, 600-char counter, autosaved draft in
`lantern-contact-draft-v1` restored on reload and corrupt-JSON-safe, `LS-XXXXXX`
success reference, draft cleared only on submit), persistent dark/light theme
(`lantern-theme-v1`, pre-paint script still honoured), 404 view, skip link,
semantic landmarks, labelled inputs, AA body contrast in both themes.

**Tier 2 — Motion (complete, with one documented fallback).**
Hero split-word intro, IntersectionObserver scroll reveals that fail open after
2s, hero pointer parallax (fine-pointer only), stat counters landing exactly on
142 / 38 / 91 / 7, pricing number tween + springy toggle buttons, case modal
fade-zoom transition, testimonial fade transitions with autoplay that pauses on
hover / focus / hidden tab, hover lifts and nav underline sweeps, circular
clip-path theme wipe from the toggle point, lagging custom-cursor ring (native
cursor untouched), magnetic primary CTAs, staggered full-screen-feel mobile menu.
Every effect is disabled under `prefers-reduced-motion` via a shared hook + CSS.

**Tier 3 — Stretch (mostly complete).**
Command palette (`Ctrl/Cmd+K`, fuzzy subsequence filter, arrows/Enter/Escape,
focus trap + return, no-op inside form fields), scroll restoration after Back
from a case, Vitest suite (17 tests: pricing math, filter/sort/count, email/URL
validation, corrupt-draft handling, grid + pricing integration), ≥44px tap
targets and fluid layout down to 320px, basic print stylesheet.

## Not finished / known gaps

- **Tier 3.1 scroll-pinned horizontal Work — skipped deliberately.** The vertical
  grid keeps Tier 1 filter/sort correctness simpler and safer; I judged a buggy
  pin worse than an honest omission.
- **True View Transitions shared-element — not attempted.** The case modal uses a
  fade-zoom transition (the brief's stated fallback). No `document.startViewTransition`.
- **Theme wipe** can show a single-frame flash on very slow paints (overlay mounts
  in the same commit as the theme swap; usually invisible).
- **320px verification** was by fluid CSS + tap-target sizing and code inspection,
  not by a physical device pass.

## Decisions

- Billing toggle uses `aria-pressed` toggle buttons (not tabs/switch) — one
  consistent semantics, easy to verify.
- Quarterly math: per-month = `Math.round(monthly * 0.85)`; billed total =
  rounded per-month × 3, formatted with `Intl.NumberFormat('en-US', USD, 0dp)`.
- Flame (`#C44900`) is never used for small text: on pine it is ~2.5:1, on ink/cream
  ~3.8:1 / 3.5:1. It carries large display type (hero CTA at 20px bold, stat
  suffixes on ink), icons, borders, focus rings, and decorative bars only. Error
  text uses theme text colour + bold + icon + flame-free wording so AA holds.
- Bare domains (`example.com`) are normalised to `https://…`; anything with spaces
  or a dot-less host is rejected.
- Contact draft persists the current step too; corrupt/partial stored JSON falls
  back to an empty draft via a defensive parser (covered by tests).
- Case routing uses History API only (no router package, per constraints):
  open pushes `/work/<slug>`, Back pops and restores saved `scrollY`, deep links
  open the case on load, unknown slugs render the 404 view.

## Verify

- `npm run build` — passes (tsc strict, zero errors, ~289 kB JS / 26 kB CSS).
- `npm test` — 17/17 pass (14 logic + 3 integration).
- `npx tsc --noEmit` — clean.
- Gates self-checked: no added dependencies (`package.json` unchanged), no runtime
  network calls (local SVGs + system fonts only), colours restricted to the five
  palette values (+ alpha), no horizontal scroll by fluid layout, console clean on
  core flows in dev.
- Keyboard: skip link, nav, cards, carousel region (arrows), accordion, modal trap,
  palette, form — all reachable; focus rings visible in both themes.
- Reduced motion: emulated via the media query path in code (hook + CSS kill
  switch) — content visible and static, counters/prices land instantly.
