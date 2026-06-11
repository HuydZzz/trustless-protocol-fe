# TMP — Trustless Messaging Protocol

Marketing site for TMP: *The HTTPS of blockchains. Powered by ZK.*

Design direction: **"Verified Channel"** — the site behaves like a secure channel being
established: content decodes and resolves to *verified* as you scroll. Near-black green-tinted
base, one cipher-green accent, hairline-drawn layout, sans + mono typography (Geist / Geist Mono).

## Stack

- React 18 + Vite
- Three.js — one persistent fullscreen canvas ("The Handshake": two point-cloud block towers
  exchanging ZK-sealed message packets; scene retunes per section via scroll state)
- GSAP (ScrollTrigger, SplitText, ScrambleText, Observer) + Lenis smooth scroll

## Sections

1. **Hero** — stacked display title with `/` slash motif and `[TMP]` mono note; one downward
   gesture glides straight into the story
2. **Story** — 3 pinned beats with stepped navigation (one scroll gesture per beat),
   marker-pen highlights, `$3B+` stat
3. **Why TMP** — typographic comparison table (TMP vs existing solution across
   Security / Cost / Use cases) with minimal hairline glyphs
4. **Use cases** — self-running marquee of 8 cards (hover to pause), CAD crosshair overlay
5. **Contact footer** — email form, link columns, giant wordmark, green noise-shader flood

Scroll choreography: sections magnetize to rest points; programmatic scrolls (anchor links,
glides) are flagged so the magnets only react to hand scrolling.

## Run

```bash
npm install
npm run dev        # local dev
npm run build      # production build → dist/
npm run preview    # serve the build
```

## Smoke test

Headless visual pass (needs the puppeteer Chrome cache present):

```bash
npm run preview &
node scripts/smoke.mjs http://localhost:4173/
# screenshots land in shots/, console errors are reported
```
