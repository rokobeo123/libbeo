# Libreria Mùa 8 — The Living Filmstrip

## Intent
Build a shareable Christmas thank-you journey grounded in real Libreria Project Mùa 8 activity photographs. The supplied Facebook posts document two school visits in the “Dệt Sắc Đan Mây” project. A third activity is planned after this site is prepared, but its content is not yet known.

## Goals
- Deliver a responsive cinematic web experience: intro, continuous filmstrip memory journey, an accessible image lightbox, and a collective outro.
- Use the approved palette (#101820, #E8DCC3, #D9A85B, #7A3438) and Cormorant Garamond + Manrope.
- Bring in a restrained particle field and scroll-scrubbed camera/film motion with reduced-motion alternatives.
- Make the two known recap chapters present, and keep content structure easy to extend when the third recap arrives.

## Non-goals
No forms, fabricated copy/facts, invented third activity, image captions per frame, or discrete next/previous carousel controls.

## Assets and truth
Source images from the user-supplied Facebook recap posts for Tiểu học Trần Quốc Toản (7–8 October) and Tiểu học Vĩnh Phúc (16 October). Use descriptive chapter-level context, not per-photo caption text. The shared/collective photo should be one of the supplied real images that can truthfully serve as a group frame. If source imagery cannot be downloaded reliably, stop and report which URLs need user-supplied assets instead of substituting stock images.

## Approaches considered
1. One static HTML file: fastest, but awkward to extend and optimize real Facebook image assets.
2. Vite + React + Three.js + GSAP + Lenis: chosen; supports particle rendering, a continuous film track, lightbox keyboard semantics, lazy-loaded local images, and future chapter data.
3. Full 3D image geometry/WebGL scene: rejected as unnecessary GPU cost and complexity; 2.5D CSS image planes plus a Three.js particle canvas achieve the intended depth.

## Motion direction
Intro begins almost black; a light sweep reveals fine particles and decoded title. Scroll progression pins one camera scene and translates/rotates grouped film frames with subtle Z depth; it never snaps one image at a time. Clicking any frame opens a keyboard-accessible lightbox. Outro gathers the film into a warm frame around the collective image and restrained thank-you credits. Lenis and ScrollTrigger are synchronized; use transform/opacity for motion and honor prefers-reduced-motion.

## Deferred content
The future third activity is an extension point, not a visible empty/placeholder chapter. It will be added when real photos, title, school/site, dates, and recap text are available.

## Technical calls
Vite, React, TypeScript, Three.js, GSAP ScrollTrigger, Lenis, Vitest, and Playwright. Self-host available font files from Google Fonts rather than relying on runtime font CDN. Facebook images may block hotlinking, so fetch and verify source images once; retain attributable source URLs in asset metadata or a concise internal manifest, not visual captions.
