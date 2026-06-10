# TMP — Trustless Messaging Protocol

Marketing site for TMP: *The HTTPS of blockchains. Powered by ZK.*

Design direction: **"Verified Channel"** — the site behaves like a secure channel being
established: content decodes and resolves to *verified* as you scroll. Near-black green-tinted
base, one cipher-green accent, hairline-drawn layout, sans + mono typography (Geist / Geist Mono).

## Stack

- React 18 + Vite
- Three.js — one persistent fullscreen canvas ("The Handshake": two point-cloud block towers
  exchanging ZK-sealed message packets; scene retunes per section via scroll state)
- GSAP (ScrollTrigger, SplitText, ScrambleText) + Lenis smooth scroll

## Sections

1. **Hero** — stacked display title with `/` slash motif, Three.js handshake scene, proof ticker
2. **Story** (`TMP/01`) — 3 pinned scroll beats: problem → middlemen ($3B counter) → solution
3. **Why TMP** (`TMP/02`) — pinned "audit bench": TMP vs existing solution across
   Security / Cost / Usecases, with stroke-drawn comparison schematics
4. **Usecases** (`TMP/03`) — pinned horizontal rail, 7 cards + synced strip menu,
   CAD crosshair hover
5. **Contact footer** (`TMP/04`) — email form, indexed columns, giant cropped wordmark,
   green noise-shader flood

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

Content source: `Web.pdf` (copy is used verbatim).
