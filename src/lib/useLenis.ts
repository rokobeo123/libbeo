import { useEffect } from 'react';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';

gsap.registerPlugin(ScrollTrigger);

const PAGE_SELECTORS = [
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

const HORIZONTAL_PIN_IDS = new Set(['journey', 'journey-2']);

export function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.095,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.15,
      smoothWheel: true,
    });

    let isPaging = false;
    let pagingUnlockTimer: ReturnType<typeof setTimeout> | null = null;
    let snapTimer: ReturnType<typeof setTimeout> | null = null;

    const getSections = () =>
      PAGE_SELECTORS.map((sel) => document.querySelector<HTMLElement>(sel)).filter(
        (el): el is HTMLElement => Boolean(el)
      );

    const getSectionBounds = (el: HTMLElement) => {
      const st = ScrollTrigger.getAll().find(
        (trigger) => trigger.trigger === el && trigger.vars.pin
      );
      if (st) {
        return { top: Math.round(st.start), bottom: Math.round(st.end), isPinned: true };
      }
      const rect = el.getBoundingClientRect();
      const top = Math.round(rect.top + window.scrollY);
      return { top, bottom: Math.round(top + rect.height), isPinned: false };
    };

    const goToTop = (targetTop: number) => {
      isPaging = true;
      if (pagingUnlockTimer) clearTimeout(pagingUnlockTimer);
      lenis.scrollTo(targetTop, {
        duration: 0.72,
        lock: true,
        onComplete: () => {
          isPaging = false;
        },
      });
      pagingUnlockTimer = setTimeout(() => {
        isPaging = false;
      }, 780);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 8) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (document.body.classList.contains('lightbox-open')) return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      if (isPaging) {
        e.preventDefault();
        return;
      }

      const sections = getSections();
      if (sections.length === 0) return;

      const y = window.scrollY;
      const vh = window.innerHeight;
      const dir = e.deltaY > 0 ? 1 : -1;

      // Locate current section containing viewport top (+ small tolerance)
      let currentIdx = 0;
      for (let i = 0; i < sections.length; i += 1) {
        const b = getSectionBounds(sections[i]);
        if (y + 40 >= b.top) {
          currentIdx = i;
        }
      }

      const currentEl = sections[currentIdx];
      const currentBounds = getSectionBounds(currentEl);

      // Inside pinned horizontal galleries (#journey / #journey-2): allow free horizontal scrubbing
      if (HORIZONTAL_PIN_IDS.has(currentEl.id) && currentBounds.isPinned) {
        if (dir > 0 && y < currentBounds.bottom - 30) return;
        if (dir < 0 && y > currentBounds.top + 30) return;
      }

      // If a vertical section is taller than the viewport, allow scrolling within it until its edge
      if (!HORIZONTAL_PIN_IDS.has(currentEl.id)) {
        const overflow = currentBounds.bottom - currentBounds.top - vh;
        if (overflow > 80) {
          if (dir > 0 && y + vh < currentBounds.bottom - 40) return;
          if (dir < 0 && y > currentBounds.top + 40) return;
        }
      }

      const targetIdx = currentIdx + dir;
      if (targetIdx < 0 || targetIdx >= sections.length) return;

      const targetBounds = getSectionBounds(sections[targetIdx]);
      e.preventDefault();
      goToTop(targetBounds.top);
    };

    const scheduleSectionEdgeSnap = () => {
      if (snapTimer) clearTimeout(snapTimer);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      snapTimer = setTimeout(() => {
        if (isPaging) return;
        if (document.body.classList.contains('lightbox-open')) return;
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
        if (Math.abs(lenis.velocity) > 0.16) {
          scheduleSectionEdgeSnap();
          return;
        }

        const currentY = window.scrollY;
        const candidates = getSections().map((el) => getSectionBounds(el).top);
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

        if (minDist >= 4 && minDist <= 160) {
          goToTop(closestTop);
        }
      }, 170);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    lenis.on('scroll', () => {
      ScrollTrigger.update();
      if (!isPaging) {
        scheduleSectionEdgeSnap();
      }
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener('wheel', onWheel);
      if (snapTimer) clearTimeout(snapTimer);
      if (pagingUnlockTimer) clearTimeout(pagingUnlockTimer);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}
