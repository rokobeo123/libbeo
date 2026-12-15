import { useEffect } from 'react';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';

gsap.registerPlugin(ScrollTrigger);

const SNAP_SECTION_SELECTORS = [
  '#home',
  '#intro',
  '#method',
  '#places',
  '#jingle-bear',
  '#journey',
  '#journey-2',
  '#tree-finale',
  '#coda',
];

export function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.095,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.15,
      smoothWheel: true,
    });

    let snapTimer: ReturnType<typeof setTimeout> | null = null;
    let isAutoSnapping = false;

    const scheduleSectionEdgeSnap = () => {
      if (snapTimer) clearTimeout(snapTimer);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      snapTimer = setTimeout(() => {
        if (isAutoSnapping) return;
        if (document.body.classList.contains('lightbox-open')) return;
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
        if (Math.abs(lenis.velocity) > 0.18) {
          scheduleSectionEdgeSnap();
          return;
        }

        const currentY = window.scrollY;
        const candidates = SNAP_SECTION_SELECTORS
          .map((sel) => document.querySelector<HTMLElement>(sel))
          .filter((el): el is HTMLElement => Boolean(el))
          .map((el) => Math.round(el.getBoundingClientRect().top + currentY));

        if (candidates.length === 0) return;

        let closestTop = candidates[0];
        let minDist = Math.abs(closestTop - currentY);
        for (const top of candidates) {
          const dist = Math.abs(top - currentY);
          if (dist < minDist) {
            minDist = dist;
            closestTop = top;
          }
        }

        // Snap cleanly to the section edge when resting near a boundary seam (4px–190px)
        if (minDist >= 4 && minDist <= 190) {
          isAutoSnapping = true;
          lenis.scrollTo(closestTop, {
            duration: 0.5,
            onComplete: () => {
              isAutoSnapping = false;
            },
          });
        }
      }, 170);
    };

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      if (!isAutoSnapping) {
        scheduleSectionEdgeSnap();
      }
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (snapTimer) clearTimeout(snapTimer);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}
