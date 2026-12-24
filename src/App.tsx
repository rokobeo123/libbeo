import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { groupPhoto, memories } from './data/memories';
import { useLenis } from './lib/useLenis';
import { ParticleField } from './components/ParticleField';
import { GlobalSnowfall } from './components/GlobalSnowfall';
import { AmbientMusic } from './components/AmbientMusic';
import { OdometerValue } from './components/OdometerValue';
import { AppleHelloIntro } from './components/AppleHelloIntro';
import { BearScreamEgg } from './components/BearScreamEgg';

const MemoryJourney = lazy(() => import('./components/MemoryJourney').then((m) => ({ default: m.MemoryJourney })));
const JingleBearRecap = lazy(() => import('./components/JingleBearRecap').then((m) => ({ default: m.JingleBearRecap })));
const ChristmasTreeFinale = lazy(() =>
  import('./components/ChristmasTreeFinale').then((m) => ({ default: m.ChristmasTreeFinale }))
);
const PhotoLightbox = lazy(() => import('./components/PhotoLightbox').then((m) => ({ default: m.PhotoLightbox })));

const useSmoothScroll = import.meta.env.VITE_DISABLE_MOTION !== '1';

gsap.registerPlugin(ScrollTrigger);

const showcaseStops = [
  {
    id: 'tqt',
    label: 'ĐIỂM TRƯỜNG · 07–08.10',
    title: 'Tiểu học Trần Quốc Toản',
    address: '33 Nhà Chung, Hoàn Kiếm, Hà Nội',
    src: '/images/tran-quoc-toan-01.jpg',
  },
  {
    id: 'vp',
    label: 'ĐIỂM TRƯỜNG · 16.10',
    title: 'Tiểu học Vĩnh Phúc',
    address: 'Số 2 Phố Vĩnh Phúc, Ba Đình, Hà Nội',
    src: '/images/vinh-phuc-01.jpg',
  },
];

const CHAPTER_NODES = [
  { id: '#home', label: '01', name: 'Mở đầu' },
  { id: '#intro', label: '02', name: 'Giới thiệu' },
  { id: '#impact', label: '03', name: 'Dấu ấn' },
  { id: '#method', label: '04', name: 'Lộ trình' },
  { id: '#places', label: '05', name: 'Dệt Sắc Đan Mây' },
  { id: '#jingle-bear', label: '06', name: 'Jingle Bear' },
  { id: '#journey', label: '07', name: 'Thư viện ảnh' },
  { id: '#tree-finale', label: '08', name: 'Cây thông & Thư' },
];

const NAV_SECTIONS = ['#intro', '#method', '#places', '#jingle-bear', '#journey', '#tree-finale'];

export default function App() {
  if (useSmoothScroll) useLenis();
  const [activePhoto, setActivePhoto] = useState<number | null>(null);
  const [lightboxSource, setLightboxSource] = useState<HTMLElement | null>(null);
  const [activePhase, setActivePhase] = useState(0);
  const [selectedStopPhoto, setSelectedStopPhoto] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [activeNavId, setActiveNavId] = useState<string>('');
  const activeStop = showcaseStops[activePhase];
  const stopPhotoOffset = activePhase === 0 ? 0 : 5;
  const activeSchoolPhotos = memories.slice(stopPhotoOffset, stopPhotoOffset + 5);
  const activeDetSacPhoto = activeSchoolPhotos[selectedStopPhoto] || activeSchoolPhotos[0];

  const mainRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const methodRef = useRef<HTMLElement>(null);
  const placesRef = useRef<HTMLElement>(null);
  const codaRef = useRef<HTMLElement>(null);
  const navLinksRef = useRef<HTMLElement>(null);
  const navIndicatorRef = useRef<HTMLSpanElement>(null);
  const placesImgRef = useRef<HTMLImageElement>(null);
  const placesCaptionRef = useRef<HTMLDivElement>(null);
  const placesFirstMount = useRef(true);

  const openLightbox = useCallback((index: number, sourceEl?: HTMLElement | null) => {
    setLightboxSource(sourceEl ?? null);
    setActivePhoto(index);
  }, []);
  const closeLightbox = useCallback(() => {
    setActivePhoto(null);
    setLightboxSource(null);
  }, []);
  const stepLightbox = useCallback((direction: number) => {
    setLightboxSource(null);
    setActivePhoto((current) => (current === null ? null : (current + direction + memories.length) % memories.length));
  }, []);

  const switchPlacesMedia = useCallback(
    (nextPhase: number, nextThumb: number) => {
      if (nextPhase === activePhase && nextThumb === selectedStopPhoto) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || !placesImgRef.current) {
        setActivePhase(nextPhase);
        setSelectedStopPhoto(nextThumb);
        return;
      }
      gsap.killTweensOf([placesImgRef.current, placesCaptionRef.current]);
      gsap.to([placesImgRef.current, placesCaptionRef.current], {
        autoAlpha: 0,
        y: 8,
        duration: 0.18,
        ease: 'power2.in',
        overwrite: 'auto',
        onComplete: () => {
          setActivePhase(nextPhase);
          setSelectedStopPhoto(nextThumb);
        },
      });
    },
    [activePhase, selectedStopPhoto]
  );

  useLayoutEffect(() => {
    if (placesFirstMount.current) {
      placesFirstMount.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const img = placesImgRef.current;
    const cap = placesCaptionRef.current;
    if (!img) return;
    const tl = gsap.timeline({ defaults: { overwrite: 'auto' } });
    tl.fromTo(
      img,
      { scale: 1.05, autoAlpha: 0, y: 0 },
      { scale: 1, autoAlpha: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }
    );
    if (cap) {
      tl.fromTo(
        cap,
        { y: 10, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
        '<0.1'
      );
    }
    return () => {
      tl.kill();
    };
  }, [activePhase, selectedStopPhoto]);

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    let rafId = 0;
    const updateScrollHud = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 40);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / maxScroll));
      const fill = document.querySelector<HTMLElement>('.chapter-rail-fill');
      if (fill) fill.style.transform = `scaleY(${progress})`;

      const probeY = window.innerHeight * 0.45;
      let nextChapter = 0;
      CHAPTER_NODES.forEach((node, idx) => {
        const el = document.querySelector<HTMLElement>(node.id);
        if (el && el.getBoundingClientRect().top <= probeY) {
          nextChapter = idx;
        }
      });
      setActiveChapterIdx((prev) => (prev === nextChapter ? prev : nextChapter));

      let nextNav = '';
      const homeEl = document.querySelector<HTMLElement>('#home');
      if (!homeEl || homeEl.getBoundingClientRect().bottom <= probeY) {
        NAV_SECTIONS.forEach((sel) => {
          const el = document.querySelector<HTMLElement>(sel);
          if (el && el.getBoundingClientRect().top <= probeY) {
            nextNav = sel;
          }
        });
      }
      setActiveNavId((prev) => (prev === nextNav ? prev : nextNav));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScrollHud);
      }
    };

    updateScrollHud();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Slide nav indicator smoothly to active section link (compositor-only x + scaleX)
  useEffect(() => {
    const nav = navLinksRef.current;
    const indicator = navIndicatorRef.current;
    if (!nav || !indicator) return;
    if (!activeNavId) {
      gsap.to(indicator, { autoAlpha: 0, duration: 0.2, overwrite: 'auto' });
      return;
    }
    const targetLink = nav.querySelector<HTMLAnchorElement>(`a[href="${activeNavId}"]`);
    if (!targetLink) {
      gsap.to(indicator, { autoAlpha: 0, duration: 0.2, overwrite: 'auto' });
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    const relX = linkRect.left - navRect.left;
    const scaleX = linkRect.width / 100;
    gsap.to(indicator, {
      x: relX,
      scaleX,
      autoAlpha: 1,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [activeNavId]);

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      // Ensure Odometer digits are positioned immediately at target without animation
      gsap.utils.toArray<HTMLElement>('.digit-strip').forEach((strip) => {
        const d = parseInt(strip.dataset.digit || '0', 10);
        gsap.set(strip, { yPercent: -(d * 10) });
      });
      return;
    }

    const mm = gsap.matchMedia();
    const context = gsap.context(() => {
      // A. Global cinema timeline
      gsap.to('.cinema-rail-fill', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: mainRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // B. Hero (#home) — Kage + Slhtte Choreographed Entry
      const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      heroTl
        .fromTo('.hero-sleigh-bg', { scale: 1.06, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.1 })
        .fromTo(
          '.hero-heading .echo-front-line',
          { yPercent: 105, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, stagger: 0.09, duration: 0.9, clearProps: 'transform,opacity,visibility' },
          '-=0.82'
        )
        .fromTo(
          '.hero-heading .echo-ghost',
          { yPercent: 105, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 0.18, stagger: 0.09, duration: 0.9, clearProps: 'transform' },
          '<0.08'
        )
        .fromTo(
          '.hero-merry-bear',
          { scale: 0.75, rotation: -6, autoAlpha: 0 },
          { scale: 1, rotation: 8, autoAlpha: 1, duration: 0.65, ease: 'back.out(1.6)', clearProps: 'opacity,visibility' },
          '-=0.55'
        )
        .fromTo(
          '.hero-topbar, .hero-description',
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
          '-=0.55'
        );

      gsap.to('.hero-word', {
        xPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2,
        },
      });

      // B2. Hero 2.5D Mouse Parallax (Desktop only via gsap.matchMedia + quickTo)
      mm.add('(min-width: 961px) and (hover: hover)', () => {
        const hero = heroRef.current;
        if (!hero) return;
        const bgX = gsap.quickTo('.hero-sleigh-bg', 'x', { duration: 0.6, ease: 'power3.out' });
        const bgY = gsap.quickTo('.hero-sleigh-bg', 'y', { duration: 0.6, ease: 'power3.out' });
        const titleX = gsap.quickTo('.hero-heading', 'x', { duration: 0.55, ease: 'power3.out' });
        const titleY = gsap.quickTo('.hero-heading', 'y', { duration: 0.55, ease: 'power3.out' });
        const ghostX = gsap.quickTo('.echo-ghost, .hero-particles', 'x', { duration: 0.7, ease: 'power3.out' });
        const ghostY = gsap.quickTo('.echo-ghost, .hero-particles', 'y', { duration: 0.7, ease: 'power3.out' });

        const onMove = (e: PointerEvent) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          bgX(-nx * 8);
          bgY(-ny * 8);
          titleX(nx * 4);
          titleY(ny * 4);
          ghostX(nx * 18);
          ghostY(ny * 18);
        };
        const onLeave = () => {
          bgX(0); bgY(0); titleX(0); titleY(0); ghostX(0); ghostY(0);
        };
        hero.addEventListener('pointermove', onMove, { passive: true });
        hero.addEventListener('pointerleave', onLeave);

        // B3. ThreeUI 3D Perspective Tilt on Roadmap cards & Places frame
        const tiltTargets = gsap.utils.toArray<HTMLElement>('#method .feature-card, #places .showcase-frame');
        const tiltCleanups: Array<() => void> = [];
        tiltTargets.forEach((el) => {
          const rxTo = gsap.quickTo(el, 'rotationX', { duration: 0.35, ease: 'power3.out' });
          const ryTo = gsap.quickTo(el, 'rotationY', { duration: 0.35, ease: 'power3.out' });
          const onCardMove = (ev: PointerEvent) => {
            const r = el.getBoundingClientRect();
            const nx = (ev.clientX - r.left) / r.width - 0.5;
            const ny = (ev.clientY - r.top) / r.height - 0.5;
            rxTo(-ny * 12);
            ryTo(nx * 12);
          };
          const onCardLeave = () => {
            rxTo(0);
            ryTo(0);
          };
          el.addEventListener('pointermove', onCardMove, { passive: true });
          el.addEventListener('pointerleave', onCardLeave);
          tiltCleanups.push(() => {
            el.removeEventListener('pointermove', onCardMove);
            el.removeEventListener('pointerleave', onCardLeave);
          });
        });

        return () => {
          hero.removeEventListener('pointermove', onMove);
          hero.removeEventListener('pointerleave', onLeave);
          tiltCleanups.forEach((fn) => fn());
        };
      });

      // C. Intro (#intro) — Crimson rule line + ledger stagger + Odometer + Press Marquee
      gsap.fromTo(
        '.intro-rule-line',
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: 'left center',
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: introRef.current, start: 'top 84%', once: true },
        }
      );
      gsap.fromTo(
        '#intro .intro-ledger > div',
        { y: 14, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          stagger: 0.06,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: introRef.current, start: 'top 84%', once: true },
        }
      );

      gsap.fromTo(
        '#intro .intro-headline, #intro .intro-note',
        { y: 16, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          stagger: 0.08,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: introRef.current, start: 'top 82%', once: true },
        }
      );

      // Odometer digit strips
      const strips = gsap.utils.toArray<HTMLElement>('.digit-strip');
      if (strips.length > 0) {
        gsap.to(strips, {
          yPercent: (_idx, target: HTMLElement) => {
            const d = parseInt(target.dataset.digit || '0', 10);
            return -(d * 10);
          },
          duration: 1.4,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: '#impact',
            start: 'top 82%',
            once: true,
          },
        });
      }

      // Press Marquee infinite loop with hover timeScale(0.2)
      const marqueeTrack = document.querySelector<HTMLElement>('.press-marquee-track');
      const marqueeWrap = document.querySelector<HTMLElement>('.press-marquee');
      if (marqueeTrack) {
        const marqueeTween = gsap.to(marqueeTrack, {
          xPercent: -50,
          ease: 'none',
          duration: 28,
          repeat: -1,
        });
        if (marqueeWrap) {
          const slowDown = () => gsap.to(marqueeTween, { timeScale: 0.2, duration: 0.4, ease: 'power2.out' });
          const speedUp = () => gsap.to(marqueeTween, { timeScale: 1, duration: 0.4, ease: 'power2.out' });
          marqueeWrap.addEventListener('pointerenter', slowDown);
          marqueeWrap.addEventListener('pointerleave', speedUp);
        }
      }

      // D. Roadmap (#method) — Sequential Chapter Rail + card highlight & 12deg icon rotation
      gsap.fromTo(
        '.roadmap-rail-fill',
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: 'left center',
          ease: 'none',
          scrollTrigger: {
            trigger: methodRef.current,
            start: 'top 78%',
            end: 'bottom 68%',
            scrub: 0.8,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('#method .feature-card').forEach((card, idx) => {
        const icon = card.querySelector<HTMLElement>('.feature-icon-box');
        ScrollTrigger.create({
          trigger: methodRef.current,
          start: `top ${72 - idx * 10}%`,
          end: 'bottom 20%',
          onEnter: () => {
            card.classList.add('is-lit');
            if (icon) gsap.to(icon, { rotation: 12, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
          },
          onLeaveBack: () => {
            card.classList.remove('is-lit');
            if (icon) gsap.to(icon, { rotation: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
          },
        });
      });

      // E. Showcases (#places): Vertical terracotta/gold rail scrub + bg watermark + title echo shadow
      gsap.fromTo(
        '#places .showcase-bg-word',
        { xPercent: -6 },
        {
          xPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: placesRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        }
      );
      gsap.fromTo(
        '#places .title-echo-shadow',
        { x: 2, y: 2 },
        {
          x: 10,
          y: 5,
          ease: 'none',
          scrollTrigger: { trigger: placesRef.current, start: 'top 85%', end: 'center 20%', scrub: 0.35 },
        }
      );
      gsap.fromTo(
        '#places .showcase-progress-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#places .showcase-steps',
            start: 'top 70%',
            end: 'bottom 65%',
            scrub: 0.6,
          },
        }
      );
      ScrollTrigger.create({
        trigger: placesRef.current,
        start: 'top center',
        end: 'bottom center',
        onUpdate: (self) => {
          const nextPhase = self.progress >= 0.48 ? 1 : 0;
          setActivePhase((prev) => (prev === nextPhase ? prev : nextPhase));
        },
      });

      // H. Coda (#coda): Image scale 1.08 -> 1 scrub + caption slide up
      gsap.fromTo(
        '.echo-group-showcase img',
        { scale: 1.08 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: codaRef.current,
            start: 'top bottom',
            end: 'center center',
            scrub: true,
          },
        }
      );
      gsap.fromTo(
        '.echo-group-showcase .showcase-caption',
        { y: 24, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: 'expo.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: {
            trigger: codaRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, mainRef);

    return () => {
      mm.revert();
      context.revert();
    };
  }, []);

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready?.then(refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;
    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>('.feature-card, .showcase-jb .showcase-step, .personal-envelope');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => document.removeEventListener('pointermove', onPointerMove);
  }, []);

  const currentPhoto = activePhoto === null ? null : memories[activePhoto];

  return (
    <main ref={mainRef} className="echo-vale-theme">
      <AppleHelloIntro />
      {/* Global Video-Timeline Progress Bar */}
      <div className="cinema-rail" aria-hidden="true">
        <div className="cinema-rail-fill" />
      </div>
      <GlobalSnowfall />
      <AmbientMusic />

      {/* Vertical Chapter Rail (Alpine Tower Ride style, desktop only) */}
      <aside className="chapter-rail" aria-label="Tiến độ các chặng">
        <div className="chapter-rail-track" aria-hidden="true">
          <div className="chapter-rail-fill" />
        </div>
        {CHAPTER_NODES.map((node, idx) => (
          <button
            key={node.id}
            type="button"
            className={`chapter-node ${activeChapterIdx === idx ? 'is-active' : ''}`}
            onClick={() => scrollToSection(node.id)}
            aria-label={`Đi tới ${node.label} ${node.name}`}
            title={`${node.label} · ${node.name}`}
          >
            <span className="chapter-node-dot" />
            <span className="chapter-node-num micro">{node.label}</span>
          </button>
        ))}
      </aside>

      {/* Fixed Minimalist Top Navigation */}
      <header className={`site-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="shell nav-inner">
          <a href="#home" className="brand" aria-label="Libreria Project Mùa 8">
            <img className="brand-logo-img" src="/images/jingle-bear-logo.jpg" alt="Jingle Bear — Libreria Project" />
            <span className="micro">LIBRERIA MÙA 8</span>
          </a>

          <nav ref={navLinksRef} className="nav-links" aria-label="Điều hướng chính">
            <span ref={navIndicatorRef} className="nav-active-indicator" aria-hidden="true" />
            <a href="#intro" onClick={(e) => { e.preventDefault(); scrollToSection('#intro'); }}>GIỚI THIỆU</a>
            <a href="#method" onClick={(e) => { e.preventDefault(); scrollToSection('#method'); }}>DỰ ÁN</a>
            <a href="#places" onClick={(e) => { e.preventDefault(); scrollToSection('#places'); }}>ĐIỂM TRƯỜNG</a>
            <a href="#jingle-bear" onClick={(e) => { e.preventDefault(); scrollToSection('#jingle-bear'); }}>JINGLE BEAR</a>
            <a href="#journey" onClick={(e) => { e.preventDefault(); scrollToSection('#journey'); }}>SỰ KIỆN</a>
            <a href="#tree-finale" onClick={(e) => { e.preventDefault(); scrollToSection('#tree-finale'); }}>CÂY THÔNG</a>
            <button
              type="button"
              className="nav-cta"
              onClick={() => scrollToSection('#coda')}
            >
              <span className="micro">✦ MERRY CHRISTMAS</span>
              <span className="cta-dot" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </header>

      {/* Framed Portal Hero with Full-Bleed Christmas Video Background */}
      <section ref={heroRef} className="echo-hero" id="home">
        <video
          className="hero-sleigh-bg"
          src="/videos/christmas-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        <div className="hero-bg-scrim" aria-hidden="true" />
        <ParticleField density={95} />

        <div className="hero-shell">
          <div className="hero-gridlines" aria-hidden="true" />
          <span className="hero-reticle hero-reticle-tl micro" aria-hidden="true">+ 21°N 105°E</span>
          <span className="hero-reticle hero-reticle-br micro" aria-hidden="true">SS8 // REC 60FPS +</span>

          {/* Card Internal Topbar */}
          <div className="hero-topbar">
            <span className="micro">DEC 2026 // GIÁNG SINH AN LÀNH</span>
            <div className="hero-topbar-links">
              <button type="button" onClick={() => scrollToSection('#intro')}>GIỚI THIỆU</button>
              <button type="button" onClick={() => scrollToSection('#places')}>ĐIỂM TRƯỜNG</button>
              <button type="button" onClick={() => scrollToSection('#jingle-bear')}>JINGLE BEAR</button>
              <button type="button" onClick={() => scrollToSection('#journey')}>SỰ KIỆN</button>
              <button type="button" onClick={() => scrollToSection('#coda')}>SUM VẦY</button>
            </div>
            <span className="micro text-gold">✦ 24.12 · NOEL</span>
          </div>

          {/* Giant Background Watermark */}
          <div className="hero-word" aria-hidden="true">christmas</div>
          <div className="hero-stage-grid hero-stage-solo">
          {/* Center-Left Spacious Hero Copy */}
          <div className="hero-copy">
            <h1 className="hero-heading echo-title">
              <span className="echo-line echo-line-merry">
                <span className="echo-ghost" aria-hidden="true">MERRY</span>
                <span className="echo-front-line">MERRY</span>
                <img className="hero-merry-bear" src="/images/merry-bear.jpg" alt="" aria-hidden="true" />
              </span>
              <span className="echo-line">
                <span className="echo-ghost" aria-hidden="true">CHRISTMAS.</span>
                <span className="echo-front-line text-glow">CHRISTMAS.</span>
              </span>
            </h1>

            <p className="hero-description">
              Chúc đại gia đình nhà Gấu một mùa Giáng sinh vui vẻ, ấm áp bên người thân. Cảm ơn mọi người đã đồng hành cùng nhau suốt nửa chặng đường đầu của Mùa 8.
            </p>
          </div>
          </div>
        </div>
      </section>

      {/* Section 1: Libreria Project Introduction (from Hồ sơ tài trợ Mùa 8) */}
      <section ref={introRef} id="intro" className="intro section-pad">
        <div className="shell intro-grid">
          <div className="intro-meta-col">
            <div className="eyebrow micro">GIỚI THIỆU DỰ ÁN</div>
            <div className="intro-rule-line" aria-hidden="true" />
            <dl className="intro-ledger">
              <div><dt className="micro">THÀNH LẬP</dt><dd>2020 · Học sinh THPT Hà Nội</dd></div>
              <div><dt className="micro">QUY MÔ</dt><dd>800+ thành viên (7 mùa) · 100+ BTC/mùa</dd></div>
              <div><dt className="micro">DẤU ẤN MÙA 7</dt><dd>3.000+ đầu sách · TH&amp;THCS Hữu Liên</dd></div>
              <div><dt className="micro">CHẶNG HIỆN TẠI</dt><dd>Mùa 8 · 2 Tiền sự kiện &amp; Sự kiện chính</dd></div>
            </dl>
          </div>
          <div className="intro-content">
            <h2 className="intro-headline">
              Libreria Project.
            </h2>
            <p className="intro-note">
              Libreria Project do học sinh các trường THPT Chuyên tại Hà Nội lập ra từ năm 2020 để mang sách và niềm vui đọc tới học sinh vùng cao, lấy cảm hứng từ câu nói của G.V. Leibniz: “Thư viện là kho tàng chứa tất cả của cải tinh thần của loài người”. Sau 7 mùa với hơn 800 thành viên và 3.000+ đầu sách gửi lên Lạng Sơn, Mùa 8 tụi mình tiếp tục kết nối học sinh, sinh viên khắp Hà Nội chuẩn bị cho chuyến đi chính vào đầu tháng 4.
            </p>
          </div>
        </div>
      </section>

      {/* Section 1B: Impact Numbers & Press Marquee (from Hồ sơ tài trợ Mùa 8) */}
      <section id="impact" className="impact-band" aria-label="Thành tựu và đối tác truyền thông">
        <div className="shell">
          <div className="impact-grid">
            <div className="impact-card">
              <div className="impact-num"><OdometerValue formatted="800+" /></div>
              <div className="impact-label micro">THÀNH VIÊN QUA 7 MÙA</div>
            </div>
            <div className="impact-card">
              <div className="impact-num"><OdometerValue formatted="3.000+" /></div>
              <div className="impact-label micro">ĐẦU SÁCH QUYÊN GÓP MÙA 7</div>
            </div>
            <div className="impact-card">
              <div className="impact-num"><OdometerValue formatted="35.000+" /></div>
              <div className="impact-label micro">LƯỢT THEO DÕI FANPAGE</div>
            </div>
            <div className="impact-card">
              <div className="impact-num"><OdometerValue formatted="70+" /></div>
              <div className="impact-label micro">ĐƠN VỊ BÁO CHÍ &amp; ĐÀI ĐƯA TIN</div>
            </div>
          </div>
        </div>

        <div className="press-marquee" aria-label="Các đơn vị báo chí và truyền thông đồng hành">
          <div className="press-marquee-track micro">
            {[0, 1].map((dup) => (
              <div className="press-marquee-group" key={dup} aria-hidden={dup === 1}>
                <span>VTV3</span>
                <span>VOV1</span>
                <span>TRUYỀN HÌNH NHÂN DÂN</span>
                <span>BÁO TUỔI TRẺ</span>
                <span>BÁO THANH NIÊN</span>
                <span>BÁO DÂN TRÍ</span>
                <span>HOA HỌC TRÒ</span>
                <span>GIÁO DỤC &amp; THỜI ĐẠI</span>
                <span>VIETNAMNET</span>
                <span>HÀ NỘI MỚI</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Project Overview — Hai chặng hành trình đã qua */}
      <section ref={methodRef} id="method" className="features section-pad">
        <div className="shell">
          <div className="section-head">
            <div>
              <div className="eyebrow micro">LỘ TRÌNH LIBRERIA MÙA 8</div>
              <h2 className="section-title">Hai chặng hành trình đã qua</h2>
            </div>
            <p className="section-lead">
              Hai Tiền sự kiện tụi mình vừa hoàn thành trong Mùa 8 trước khi mang toàn bộ sách và tiền quỹ lên điểm trường miền núi phía Bắc vào đầu tháng 4.
            </p>
          </div>

          <div className="roadmap-rail" aria-hidden="true">
            <div className="roadmap-rail-fill" />
          </div>
          <div className="feature-grid">
            <article className="feature-card" data-step="01">
              <div className="feature-icon-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v16H4.5A2.5 2.5 0 0 0 2 21.5V5.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v16h7.5a2.5 2.5 0 0 1 2.5 2.5V5.5z"/></svg></div>
              <div className="feature-meta micro">TIỀN SỰ KIỆN I · DỆT SẮC ĐAN MÂY</div>
              <h3>Chuỗi tour các trường tiểu học</h3>
              <p>Đổi sách lấy quà, chơi booth games, gấp đồ thủ công và trò chuyện cùng các em nhỏ ở các trường tiểu học Hà Nội.</p>
            </article>

            <article className="feature-card" data-step="02">
              <div className="feature-icon-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H13a3 3 0 0 0 3-3V8.5"/></svg></div>
              <div className="feature-meta micro">TIỀN SỰ KIỆN II · JINGLE BEAR</div>
              <h3>Workshop sáng tạo &amp; gây quỹ</h3>
              <p>Gặp gỡ tại The Coffee Links (50 Vũ Phạm Hàm, 05.12) để làm đồ thủ công, chụp ảnh Polaroid, gây quỹ và gom sách.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 3: Warm Winter Snow Sticky Showcase — Tiền sự kiện 01: Dệt Sắc Đan Mây */}
      <section ref={placesRef} id="places" className="showcase section-pad">
        <div className="shell showcase-layout">
          <div className="showcase-sticky">
            <div className="showcase-bg-word" aria-hidden="true">Dệt sắc</div>
            <div className="showcase-chapter-mark" aria-hidden="true">01<span> / 02</span></div>
            <div className="showcase-frame">
              <button
                type="button"
                className="jb-frame-trigger"
                onClick={() => openLightbox(stopPhotoOffset + selectedStopPhoto, placesImgRef.current)}
                aria-label={`Phóng to ảnh ${activeStop.title}: ${activeDetSacPhoto.alt}`}
              >
                <img
                  ref={placesImgRef}
                  key={activeDetSacPhoto.id}
                  src={activeDetSacPhoto.src}
                  alt={activeDetSacPhoto.alt}
                  style={{ objectPosition: activeDetSacPhoto.focalPoint }}
                />
                <div className="showcase-scrim" />
                <div className="showcase-caption micro" ref={placesCaptionRef}>
                  <span>{activeStop.label}</span>
                  <span>PHÓNG TO ↗</span>
                </div>
              </button>
            </div>
            <div className="jb-thumb-strip jb-thumb-strip-light" role="tablist" aria-label={`Chọn ảnh ${activeStop.title}`}>
              {activeSchoolPhotos.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedStopPhoto === idx}
                  className={`jb-thumb ${selectedStopPhoto === idx ? 'is-active' : ''}`}
                  onClick={() => switchPlacesMedia(activePhase, idx)}
                  aria-label={`Xem ảnh ${idx + 1}: ${item.alt}`}
                >
                  <img src={item.src} alt="" />
                </button>
              ))}
            </div>
          </div>

          <div className="showcase-steps">
            <div className="showcase-progress-track" aria-hidden="true">
              <div className="showcase-progress-fill" />
            </div>
            <div className="eyebrow micro showcase-kicker">TIỀN SỰ KIỆN 01</div>
            <h2 className="showcase-chapter-title">
              <span className="title-echo-wrap">
                <span className="title-echo-shadow" aria-hidden="true">Dệt sắc</span>
                <span className="title-echo-front">Dệt sắc</span>
              </span>
              <br />
              <em className="title-echo-wrap">
                <span className="title-echo-shadow" aria-hidden="true">đan mây.</span>
                <span className="title-echo-front">đan mây.</span>
              </em>
            </h2>
            <p className="showcase-chapter-note">Ở cả hai điểm trường, sân trường lúc nào cũng rộn ràng tiếng cười với đủ trò chơi, góc gấp giấy và những phần quà nhỏ trao tận tay các em.</p>
            {showcaseStops.map((stop, idx) => (
              <button
                type="button"
                key={stop.id}
                className={`showcase-step ${activePhase === idx ? 'is-active' : ''}`}
                onMouseEnter={() => switchPlacesMedia(idx, 0)}
                onFocus={() => switchPlacesMedia(idx, 0)}
                onClick={() => switchPlacesMedia(idx, 0)}
                aria-pressed={activePhase === idx}
              >
                <span className="step-label">{stop.label}</span>
                <span className="step-heading">{stop.title}</span>
                <span className="step-body">{stop.address}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3B: Event 02 — Jingle Bear Christmas Recap */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <JingleBearRecap onOpenPhoto={openLightbox} />
      </Suspense>

      {/* Section 4: Horizontal Events & Memory Gallery */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <MemoryJourney onOpen={openLightbox} />
      </Suspense>

      {/* Section 5: 3D Christmas Tree & Personal Letter */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <ChristmasTreeFinale />
      </Suspense>

      {/* Section 6: Group Photo Coda */}
      <section ref={codaRef} id="coda" className="echo-coda">
        <div className="shell coda-inner">
          <figure className="echo-group-showcase">
            <img src={groupPhoto.src} alt={groupPhoto.alt} loading="lazy" />
            <div className="showcase-caption">
              <span className="micro text-gold">✦LIBRERIA SS8</span>
              <h3>Cho cái lịch hẹn outing đi=)))</h3>
            </div>
          </figure>
          <div className="coda-donate-card">
            <p className="coda-donate-text">ng nghèo vượt khó, dlam fin xin phép nhận donate ạ=))</p>
            <div className="coda-donate-qr-wrap">
              <img
                src="/images/donate-qr.jpg"
                alt="Mã QR Techcombank - Nguyen Dang Lam - 1176 0999 99"
                loading="lazy"
              />
            </div>
          </div>
          <div className="coda-egg-wrap">
            <BearScreamEgg />
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="site-footer" aria-label="Thông tin Libreria Project">
        <div className="shell footer-shell">
          <div className="footer-brand-col">
            <div className="footer-brand-row">
              <img className="brand-logo-img" src="/images/jingle-bear-logo.jpg" alt="Libreria Project" />
              <div>
                <div className="micro text-gold">LIBRERIA PROJECT · EST. 2020</div>
                <p className="footer-tagline">Dự án học sinh Hà Nội mang sách và lớp học kỹ năng tới trẻ em vùng cao.</p>
              </div>
            </div>
          </div>

          <div className="footer-links-col">
            <span className="micro">CHẶNG MÙA 8</span>
            <nav className="footer-nav" aria-label="Điều hướng cuối trang">
              <a href="#intro" onClick={(e) => { e.preventDefault(); scrollToSection('#intro'); }}>Giới thiệu</a>
              <a href="#places" onClick={(e) => { e.preventDefault(); scrollToSection('#places'); }}>Tiền sự kiện 01</a>
              <a href="#jingle-bear" onClick={(e) => { e.preventDefault(); scrollToSection('#jingle-bear'); }}>Tiền sự kiện 02</a>
              <a href="#journey" onClick={(e) => { e.preventDefault(); scrollToSection('#journey'); }}>Thư viện ảnh</a>
            </nav>
          </div>

          <div className="footer-links-col">
            <span className="micro">KẾT NỐI</span>
            <div className="footer-nav">
              <a href="https://www.facebook.com/Libreriaproject" target="_blank" rel="noreferrer">Facebook</a>
              <a href="https://www.instagram.com/libreriaproject" target="_blank" rel="noreferrer">Instagram</a>
              <a href="https://www.tiktok.com/@libreria_project?lang=en" target="_blank" rel="noreferrer">TikTok</a>
            </div>
          </div>
        </div>
        <div className="shell footer-bottom">
          <span className="micro">LIBRERIA PROJECT MÙA 8 · HÀ NỘI</span>
          <button type="button" className="footer-top-btn micro" onClick={() => scrollToSection('#home')}>
            LÊN ĐẦU TRANG ↑
          </button>
        </div>
      </footer>

      {/* Interactive Lightbox */}
      <Suspense fallback={null}>
        <PhotoLightbox photo={currentPhoto} sourceEl={lightboxSource} onClose={closeLightbox} onStep={stepLightbox} />
      </Suspense>
    </main>
  );
}
