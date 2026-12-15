import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { groupPhoto, memories } from './data/memories';
import { useLenis } from './lib/useLenis';
import { ParticleField } from './components/ParticleField';
import { HeroSnow } from './components/HeroSnow';
import {
  fetchRemoteWishes,
  loadLocalWishes,
  mergeWishes,
  SEEDED_WISHES,
  submitWish,
  type TreeWish,
} from './data/wishes';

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
    body: 'Những trang sách được mở ra giữa tiếng cười giòn tan và những cánh tay bé nhỏ giơ cao.',
    src: '/images/tran-quoc-toan-01.jpg',
  },
  {
    id: 'vp',
    label: 'ĐIỂM TRƯỜNG · 16.10',
    title: 'Tiểu học Vĩnh Phúc',
    body: 'Cùng một hành trình trao sách, tặng quà và sẻ chia những khoảnh khắc dịu dàng với thầy cô và học sinh.',
    src: '/images/vinh-phuc-01.jpg',
  },
];

export default function App() {
  if (useSmoothScroll) useLenis();
  const [activePhoto, setActivePhoto] = useState<number | null>(null);
  const [activePhase, setActivePhase] = useState(0);
  const [selectedStopPhoto, setSelectedStopPhoto] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [wishes, setWishes] = useState<TreeWish[]>(() => mergeWishes(loadLocalWishes(), SEEDED_WISHES));
  const [activeWish, setActiveWish] = useState<TreeWish | null>(() => SEEDED_WISHES[0]);
  const activeStop = showcaseStops[activePhase];
  const stopPhotoOffset = activePhase === 0 ? 0 : 5;
  const activeSchoolPhotos = memories.slice(stopPhotoOffset, stopPhotoOffset + 5);
  const activeDetSacPhoto = activeSchoolPhotos[selectedStopPhoto] || activeSchoolPhotos[0];

  useEffect(() => {
    let mounted = true;
    fetchRemoteWishes().then((remote) => {
      if (!mounted || remote.length === 0) return;
      setWishes((prev) => mergeWishes(remote, prev, SEEDED_WISHES));
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleAddWish = useCallback(async (draft: Omit<TreeWish, 'id' | 'createdAt'>) => {
    const created = await submitWish(draft);
    setWishes((prev) => mergeWishes([created], prev));
    setActiveWish(created);
  }, []);

  const mainRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const methodRef = useRef<HTMLElement>(null);
  const placesRef = useRef<HTMLElement>(null);
  const codaRef = useRef<HTMLElement>(null);

  const closeLightbox = useCallback(() => setActivePhoto(null), []);
  const stepLightbox = useCallback((direction: number) => {
    setActivePhoto((current) => (current === null ? null : (current + direction + memories.length) % memories.length));
  }, []);

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      // 1. Opening film title sequence
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.75 } });
      tl.from('.hero-topbar', { y: -12, opacity: 0, duration: 0.5 })
        .from('.hero-heading .echo-front-line', { yPercent: 32, opacity: 0, stagger: 0.1, duration: 0.65 }, '-=0.3')
        .from('.hero-description', { y: 14, opacity: 0, duration: 0.5 }, '-=0.35')
;

      // 2. Global cinema timeline progress bar
      gsap.to('.cinema-rail-fill', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: mainRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      // 3. Multi-plane parallax exit on Hero
      gsap.to('.hero-copy', {
        y: -70,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
      gsap.to('.hero-word', {
        x: 90,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      // 4. Scene 2 (#intro): GSAP clip-path + expo text reveal
      gsap.from('#intro .intro-headline', {
        clipPath: 'inset(0 0 100% 0)',
        y: 22,
        duration: 0.75,
        ease: 'expo.out',
        clearProps: 'clipPath,transform',
        scrollTrigger: {
          trigger: introRef.current,
          start: 'top 92%',
          once: true,
        },
      });
      gsap.from('#intro .intro-note, #intro .intro-ledger div', {
        y: 18,
        opacity: 0,
        stagger: 0.06,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: introRef.current,
          start: 'top 92%',
          once: true,
        },
      });

      // 4b. Impact Counters (800+, 3000+, 35000+, 70+)
      gsap.utils.toArray<HTMLElement>('.impact-num').forEach((el) => {
        const target = parseInt(el.dataset.target || '0', 10);
        const suffix = el.dataset.suffix || '';
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#impact',
            start: 'top 90%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val).toLocaleString('vi-VN')}${suffix}`;
          },
        });
      });

      // 5. Scene 3 (#method): single clean 60fps staggered reveal (never stuck at opacity 0)
      gsap.from('#method .section-title, #method .section-lead', {
        y: 18,
        opacity: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: 'expo.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: methodRef.current,
          start: 'top 92%',
          once: true,
        },
      });
      gsap.from('#method .feature-card', {
        y: 22,
        opacity: 0,
        stagger: 0.1,
        duration: 0.7,
        ease: 'expo.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: methodRef.current,
          start: 'top 90%',
          once: true,
        },
      });

      // 6. Scene 4 (#places): smooth GPU-only reveal + scroll-linked timeline progress
      gsap.from('#places .showcase-kicker, #places .showcase-chapter-title, #places .showcase-chapter-note', {
        y: 26,
        opacity: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: placesRef.current,
          start: 'top 84%',
          once: true,
        },
      });
      gsap.fromTo(
        '#places .showcase-frame',
        { clipPath: 'inset(14% 0% 0% 0%)', opacity: 0.25 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'clipPath,opacity',
          scrollTrigger: {
            trigger: placesRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );
      gsap.from('#places .showcase-step', {
        y: 26,
        opacity: 0,
        stagger: 0.12,
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: '#places .showcase-steps',
          start: 'top 82%',
          once: true,
        },
      });
      gsap.from('#places .activity-chip', {
        y: 14,
        opacity: 0,
        stagger: 0.045,
        duration: 0.5,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: '#places .activity-strip',
          start: 'top 90%',
          once: true,
        },
      });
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
            scrub: true,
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

      // 7. Scene 6 (#coda): cinema reveal
      gsap.from('.echo-group-showcase', {
        scale: 0.97,
        opacity: 0.65,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: codaRef.current,
          start: 'top 90%',
          once: true,
        },
      });
      gsap.from('.coda-narrative > *', {
        y: 22,
        opacity: 0,
        stagger: 0.09,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: codaRef.current,
          start: 'top 88%',
          once: true,
        },
      });
    }, mainRef);
    return () => context.revert();
  }, []);

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready?.then(refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  const currentPhoto = activePhoto === null ? null : memories[activePhoto];

  return (
    <main ref={mainRef} className="echo-vale-theme">
      {/* Global Video-Timeline Progress Bar */}
      <div className="cinema-rail" aria-hidden="true">
        <div className="cinema-rail-fill" />
      </div>

      {/* Fixed Minimalist Top Navigation */}
      <header className={`site-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="shell nav-inner">
          <a href="#home" className="brand" aria-label="Libreria Project Mùa 8">
            <img className="brand-logo-img" src="/images/jingle-bear-logo.jpg" alt="Jingle Bear — Libreria Project" />
            <span className="micro">LIBRERIA MÙA 8</span>
          </a>

          <nav className="nav-links" aria-label="Điều hướng chính">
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
        <HeroSnow />

        <div className="hero-shell">
          <div className="hero-gridlines" aria-hidden="true" />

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
              <span className="echo-line">
                <span className="echo-ghost" aria-hidden="true">MERRY</span>
                <span className="echo-front-line">MERRY</span>
              </span>
              <span className="echo-line">
                <span className="echo-ghost" aria-hidden="true">CHRISTMAS.</span>
                <span className="echo-front-line text-glow">CHRISTMAS.</span>
              </span>
            </h1>

            <p className="hero-description">
              Gửi đại gia đình Libreria — chúc một mùa Giáng sinh an lành, ấm áp ánh đèn và tràn đầy niềm vui sum vầy. Cảm ơn vì đã cùng nhau viết nên những trang ký ức đẹp của Mùa 8.
            </p>
          </div>
          </div>
        </div>

        {/* Scroll Cue */}
        <button
          type="button"
          className="scroll-cue"
          onClick={() => scrollToSection('#intro')}
          aria-label="Cuộn xuống"
        >
          <span className="micro">Cuộn để xem hành trình</span>
          <span className="scroll-cue-circle" aria-hidden="true">↓</span>
        </button>
      </section>

      {/* Section 1: Libreria Project Introduction (from Hồ sơ tài trợ Mùa 8) */}
      <section ref={introRef} id="intro" className="intro section-pad">
        <div className="shell intro-grid">
          <div className="intro-meta-col">
            <div className="eyebrow micro">GIỚI THIỆU DỰ ÁN</div>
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
              Thành lập từ năm 2020 bởi học sinh các trường THPT Chuyên tại Hà Nội, Libreria Project là dự án phi lợi nhuận với sứ mệnh lan tỏa văn hóa đọc và thu hẹp khoảng cách giáo dục — lấy cảm hứng từ câu nói của G.V. Leibniz: “Thư viện là kho tàng chứa tất cả của cải tinh thần của loài người”. Sau 7 mùa với hơn 800 thành viên cùng 3.000+ đầu sách gửi tới vùng cao Lạng Sơn, Mùa 8 tiếp tục mở rộng kết nối học sinh, sinh viên trên khắp Hà Nội hướng tới Sự kiện chính tại điểm trường miền núi phía Bắc.
            </p>
          </div>
        </div>
      </section>

      {/* Section 1B: Impact Numbers & Press Marquee (from Hồ sơ tài trợ Mùa 8) */}
      <section id="impact" className="impact-band" aria-label="Thành tựu và đối tác truyền thông">
        <div className="shell">
          <div className="impact-grid">
            <div className="impact-card">
              <div className="impact-num" data-target="800" data-suffix="+">800+</div>
              <div className="impact-label micro">THÀNH VIÊN QUA 7 MÙA</div>
            </div>
            <div className="impact-card">
              <div className="impact-num" data-target="3000" data-suffix="+">3.000+</div>
              <div className="impact-label micro">ĐẦU SÁCH QUYÊN GÓP MÙA 7</div>
            </div>
            <div className="impact-card">
              <div className="impact-num" data-target="35000" data-suffix="+">35.000+</div>
              <div className="impact-label micro">LƯỢT THEO DÕI FANPAGE</div>
            </div>
            <div className="impact-card">
              <div className="impact-num" data-target="70" data-suffix="+">70+</div>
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

      {/* Section 2: Project Overview — Những chặng đã thực hiện */}
      <section ref={methodRef} id="method" className="features section-pad">
        <div className="shell">
          <div className="section-head">
            <div>
              <div className="eyebrow micro">NHỮNG CHẶNG ĐÃ ĐI QUA</div>
              <h2 className="section-title">Hành trình Libreria</h2>
            </div>
            <p className="section-lead">
              Tổng hợp các dấu mốc thực tế từ Mùa 7 đến hai Tiền sự kiện đã hoàn thành trong Mùa 8.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v16H4.5A2.5 2.5 0 0 0 2 21.5V5.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v16h7.5a2.5 2.5 0 0 1 2.5 2.5V5.5z"/></svg></div>
              <div className="feature-meta micro">DẤU ẤN MÙA 7 · HỮU LIÊN</div>
              <h3>3.000+ đầu sách tới Lạng Sơn</h3>
              <p>Hoàn thành Sắc Vọng Ca, Mật Nhiên và Sự kiện chính Hạ Khúc Thanh Ngân tại Trường TH&amp;THCS Hữu Liên, tỉnh Lạng Sơn.</p>
            </article>

            <article className="feature-card">
              <div className="feature-icon-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H13a3 3 0 0 0 3-3V8.5"/></svg></div>
              <div className="feature-meta micro">TIỀN SỰ KIỆN I · DỆT SẮC ĐAN MÂY</div>
              <h3>Chuỗi tour trường tiểu học</h3>
              <p>Đã diễn ra tại Tiểu học Trần Quốc Toản (07–08.10) và Tiểu học Vĩnh Phúc (16.10) với đổi sách, workshop thủ công và giao lưu sân trường.</p>
            </article>

            <article className="feature-card">
              <div className="feature-icon-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg></div>
              <div className="feature-meta micro">TIỀN SỰ KIỆN II · JINGLE BEAR</div>
              <h3>Ngày hội Giáng sinh 05.12</h3>
              <p>Tổ chức tại The Coffee Links (50 Vũ Phạm Hàm) với quyên góp sách, chụp ảnh Polaroid, trao quà thủ công và giấy chứng nhận.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 3: Warm Winter Snow Sticky Showcase — Tiền sự kiện 01: Dệt Sắc Đan Mây */}
      <section ref={placesRef} id="places" className="showcase section-pad">
        <div className="shell showcase-layout">
          <div className="showcase-sticky">
            <div className="showcase-chapter-mark" aria-hidden="true">01<span> / 02</span></div>
            <div className="showcase-frame">
              <button
                type="button"
                className="jb-frame-trigger"
                onClick={() => setActivePhoto(stopPhotoOffset + selectedStopPhoto)}
                aria-label={`Phóng to ảnh ${activeStop.title}: ${activeDetSacPhoto.alt}`}
              >
                <img
                  key={activeDetSacPhoto.id}
                  className="showcase-photo-fade"
                  src={activeDetSacPhoto.src}
                  alt={activeDetSacPhoto.alt}
                  style={{ objectPosition: activeDetSacPhoto.focalPoint }}
                />
                <div className="showcase-scrim" />
                <div className="showcase-caption micro">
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
                  onClick={() => setSelectedStopPhoto(idx)}
                  aria-label={`Xem ảnh ${idx + 1}: ${item.alt}`}
                >
                  <img src={item.src} alt="" />
                </button>
              ))}
            </div>
            <p className="showcase-image-credit">Ảnh tư liệu {activeStop.title} do Libreria Project cung cấp</p>
          </div>

          <div className="showcase-steps">
            <div className="showcase-progress-track" aria-hidden="true">
              <div className="showcase-progress-fill" />
            </div>
            <div className="eyebrow micro showcase-kicker">TIỀN SỰ KIỆN 01 · CHUỖI TOUR TIỂU HỌC</div>
            <h2 className="showcase-chapter-title">Dệt sắc<br /><em>đan mây.</em></h2>
            <p className="showcase-chapter-note">Hai bộ ảnh riêng cho từng điểm trường. Chọn điểm trường để chuyển bộ 5 ảnh tương ứng.</p>
            {showcaseStops.map((stop, idx) => (
              <button
                type="button"
                key={stop.id}
                className={`showcase-step ${activePhase === idx ? 'is-active' : ''}`}
                onMouseEnter={() => {
                  if (activePhase !== idx) {
                    setActivePhase(idx);
                    setSelectedStopPhoto(0);
                  }
                }}
                onFocus={() => {
                  if (activePhase !== idx) {
                    setActivePhase(idx);
                    setSelectedStopPhoto(0);
                  }
                }}
                onClick={() => {
                  setActivePhase(idx);
                  setSelectedStopPhoto(0);
                }}
                aria-pressed={activePhase === idx}
              >
                <span className="step-label">{stop.label}</span>
                <span className="step-heading">{stop.title}</span>
                <span className="step-body">{stop.body}</span>
              </button>
            ))}

            <div className="activity-strip" aria-label="Các hoạt động thực tế trong Dệt Sắc Đan Mây">
              <div className="micro activity-strip-title">HOẠT ĐỘNG THỰC TẾ TẠI ĐIỂM TRƯỜNG</div>
              <div className="activity-chips">
                <span className="activity-chip">Workshop: Thiệp thủ công</span>
                <span className="activity-chip">Workshop: Flying Bat</span>
                <span className="activity-chip">Workshop: Hoa kẹo mút</span>
                <span className="activity-chip">Game: Vũ điệu nhiệm màu</span>
                <span className="activity-chip">Game: Đoàn tàu vui vẻ</span>
                <span className="activity-chip">Game: Ngưng đọng thời gian</span>
                <span className="activity-chip">Game: Tẩm quất thông minh</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3B: Event 02 — Jingle Bear Christmas Recap */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <JingleBearRecap onOpenPhoto={setActivePhoto} />
      </Suspense>

      {/* Section 4: Horizontal Events & Memory Gallery */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <MemoryJourney onOpen={setActivePhoto} />
      </Suspense>

      {/* Section 5: Coda */}
      <section ref={codaRef} id="coda" className="echo-coda">
        <div className="shell coda-inner">
          <figure className="echo-group-showcase">
            <img src={groupPhoto.src} alt={groupPhoto.alt} loading="lazy" />
            <div className="showcase-caption">
              <span className="micro text-gold">✦ MERRY CHRISTMAS · LIBRERIA MÙA 8</span>
              <h3>CÙNG NHAU, ĐÓN MỘT MÙA GIÁNG SINH AN LÀNH &amp; ẤM ÁP.</h3>
            </div>
          </figure>

          <div className="coda-narrative">
            <div className="eyebrow micro">MERRY CHRISTMAS · LIBRERIA MÙA 8</div>
            <h2 className="coda-heading">
              Cảm ơn vì đã cùng nhau <span className="text-ember">viết tiếp.</span>
            </h2>
            <div className="coda-credits">
              <p>Gửi các em nhỏ — mong những trang sách luôn mang đến thật nhiều niềm vui.</p>
              <p>Gửi thầy cô, gia đình và những tấm lòng đã đón Libreria bằng sự dịu dàng.</p>
              <p>Gửi từng tình nguyện viên đã cùng nhau làm nên một Mùa 8 đáng nhớ.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5B: Grand Finale 3D Christmas Tree & Wishes Board */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <ChristmasTreeFinale
          wishes={wishes}
          activeWish={activeWish}
          onSelectWish={setActiveWish}
          onAddWish={handleAddWish}
        />
      </Suspense>

      {/* Editorial Footer */}
      <footer className="site-footer" aria-label="Thông tin Libreria Project">
        <div className="shell footer-shell">
          <div className="footer-brand-col">
            <div className="footer-brand-row">
              <img className="brand-logo-img" src="/images/jingle-bear-logo.jpg" alt="Libreria Project" />
              <div>
                <div className="micro text-gold">LIBRERIA PROJECT · EST. 2020</div>
                <p className="footer-tagline">Dự án phi lợi nhuận lan tỏa văn hóa đọc &amp; thu hẹp khoảng cách giáo dục.</p>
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
              <a href="https://www.tiktok.com/@libreria.project" target="_blank" rel="noreferrer">TikTok</a>
              <a href="mailto:libreriaproject.hr@gmail.com">libreriaproject.hr@gmail.com</a>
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
        <PhotoLightbox photo={currentPhoto} onClose={closeLightbox} onStep={stepLightbox} />
      </Suspense>
    </main>
  );
}
