# Libreria Filmstrip Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Ship a polished responsive Libreria Mùa 8 Christmas gratitude experience with a continuous cinematic photo journey.

**Architecture:** Vite + React + TypeScript. Three.js renders a single low-cost particle layer; DOM image frames provide sharp photos, semantics and lightbox interaction. GSAP ScrollTrigger pins the journey and scrubs continuous grouped film transforms; Lenis drives smooth scroll.

**Tech Stack:** Vite, React, TypeScript, Three.js, GSAP ScrollTrigger, Lenis, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-29-libreria-filmstrip-design.md`

## Global Constraints
- Palette: `#101820`, `#E8DCC3`, `#D9A85B`, `#7A3438`.
- Fonts: Cormorant Garamond + Manrope, locally served.
- Only two currently documented activity chapters; do not show a fake third chapter or placeholder.
- No caption for every image, card grid, slider snapping, or fake form.
- Click-to-open lightbox must work by keyboard and pointer; honor reduced motion.
- Do not substitute stock imagery for supplied project photos.

## Review Focus
- Facebook photo URLs require auth/expire: ensure assets are locally available and provenance retained.
- A browser with `prefers-reduced-motion` must get a usable non-pinned flow and static particles.
- Rapid opening/closing of lightbox must not leave scroll locked or focus lost.
- Mobile width and short viewport: film content remains reachable and doesn't force horizontal page overflow.
- Missing/failed image asset: show an intentional accessible fallback without fictional project visuals.

---

### Task 1: Establish app and asset pipeline
**Files:** `package.json`, Vite config, `index.html`, `src/main.tsx`, `src/styles.css`, `src/data/memories.ts`, `public/images/`, tests.
- Add dependencies and test scripts; set up local fonts and a real-image manifest.
- Add tests checking the manifest has the two supplied chapter records and no placeholder chapter.
- Download and validate public photos from the supplied recap galleries; record source post and asset names.
- Build/run tests and Vite production build.

### Task 2: Filmstrip journey and particle scene
**Files:** `src/App.tsx`, `src/components/Intro.tsx`, `src/components/FilmstripJourney.tsx`, `src/components/ParticleField.tsx`, `src/lib/motion.ts`, tests.
- Test that journey renders image frames without individual captions and supports reduced motion.
- Implement one Three.js point field, intro light/text reveal, Lenis/ScrollTrigger sync, one pinned continuous film path with group movement and depth variations, chapter interludes, and outro gathering.
- Verify build and unit tests.

### Task 3: Accessible lightbox and responsive finishing
**Files:** `src/components/MemoryLightbox.tsx`, `src/App.tsx`, `src/styles.css`, Playwright tests.
- Tests: click/Enter opens selected photo, Escape closes, focus returns, next/previous keyboard navigation, mobile view, reduced-motion flow.
- Add dialog semantics, focus management, body scroll restoration, alt text, visible focus, touch-safe controls, responsive film path.
- Run tests, build, Playwright on desktop/mobile and Impeccable audit/polish; fix defects.
