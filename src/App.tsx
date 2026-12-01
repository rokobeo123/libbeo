import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { groupPhoto, memories } from './data/memories';
import { useLenis } from './lib/useLenis';
import { ParticleField } from './components/ParticleField';

const MemoryJourney = lazy(() => import('./components/MemoryJourney').then((m) => ({ default: m.MemoryJourney })));
const PhotoLightbox = lazy(() => import('./components/PhotoLightbox').then((m) => ({ default: m.PhotoLightbox })));

const useSmoothScroll = import.meta.env.VITE_DISABLE_MOTION !== '1';

gsap.registerPlugin(ScrollTrigger);

const showcaseStops = [
  {
    id: 'tqt',
    label: 'DỆT SẮC ĐAN MÂY · ĐIỂM TRƯỜNG 01 (07–08.10)',
    title: 'TIỂU HỌC TRẦN QUỐC TOẢN.',
    body: 'Điểm trường đầu tiên trong chuỗi sự kiện Dệt Sắc Đan Mây — nơi những trang sách được mở ra giữa tiếng cười giòn tan và những cánh tay bé nhỏ giơ cao.',
    src: '/images/tran-quoc-toan-01.jpg',
  },
  {
    id: 'vp',
    label: 'DỆT SẮC ĐAN MÂY · ĐIỂM TRƯỜNG 02 (16.10)',
    title: 'TIỂU HỌC VĨNH PHÚC.',
    body: 'Điểm trường thứ hai của cùng sự kiện Dệt Sắc Đan Mây — tiếp nối hành trình trao sách, tặng quà và lưu giữ những khoảnh khắc dịu dàng cùng thầy cô và học sinh.',
    src: '/images/vinh-phuc-01.jpg',
  },
];

export default function App() {
  if (useSmoothScroll) useLenis();
  const [activePhoto, setActivePhoto] = useState<number | null>(null);
  const [activePhase, setActivePhase] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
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
    const context = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.7 } });
      tl.from('.hero-topbar', { y: -12, duration: 0.5 })
        .from('.hero-copy .eyebrow', { y: 12, duration: 0.45 }, '-=0.3')
        .from('.hero-heading .echo-front-line', { yPercent: 28, stagger: 0.08, duration: 0.6 }, '-=0.3')
        .from('.hero-description', { y: 12, duration: 0.45 }, '-=0.3')
        .from('.hero-aside', { y: 14, duration: 0.5 }, '-=0.35');

      gsap.from('.coda-inner', {
        y: 36,
        duration: 0.85,
        scrollTrigger: { trigger: codaRef.current, start: 'top 80%', end: 'center center', scrub: 0.75 },
      });
    });
    return () => context.revert();
  }, []);

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  const currentPhoto = activePhoto === null ? null : memories[activePhoto];

  return (
    <main className="echo-vale-theme">
      {/* Fixed Minimalist Top Navigation */}
      <header className={`site-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="shell nav-inner">
          <a href="#home" className="brand" aria-label="Libreria Project Mùa 8">
            <img className="brand-logo-img" src="/images/jingle-bear-logo.jpg" alt="Jingle Bear — Libreria Project" />
            <span className="micro">LIBRERIA MÙA 8</span>
          </a>

          <nav className="nav-links" aria-label="Điều hướng chính">
            <a href="#intro" onClick={(e) => { e.preventDefault(); scrollToSection('#intro'); }}>LỜI CHÚC</a>
            <a href="#method" onClick={(e) => { e.preventDefault(); scrollToSection('#method'); }}>GIÁNG SINH</a>
            <a href="#places" onClick={(e) => { e.preventDefault(); scrollToSection('#places'); }}>DỆT SẮC ĐAN MÂY</a>
            <a href="#journey" onClick={(e) => { e.preventDefault(); scrollToSection('#journey'); }}>SỰ KIỆN</a>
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
        <ParticleField density={380} />

        <div className="hero-shell">
          <div className="hero-gridlines" aria-hidden="true" />

          {/* Card Internal Topbar */}
          <div className="hero-topbar">
            <span className="micro">DEC 2026 // GIÁNG SINH AN LÀNH</span>
            <div className="hero-topbar-links">
              <button type="button" onClick={() => scrollToSection('#intro')}>LỜI CHÚC</button>
              <button type="button" onClick={() => scrollToSection('#places')}>DỆT SẮC ĐAN MÂY</button>
              <button type="button" onClick={() => scrollToSection('#journey')}>SỰ KIỆN</button>
              <button type="button" onClick={() => scrollToSection('#coda')}>SUM VẦY</button>
            </div>
            <span className="micro text-gold">✦ 24.12 · NOEL</span>
          </div>

          {/* Giant Background Watermark */}
          <div className="hero-word" aria-hidden="true">christmas</div>

          {/* Left Hero Copy */}
          <div className="hero-copy">
            <div className="eyebrow micro">
              LIBRERIA PROJECT · MÙA 8 — GIÁNG SINH 2026
            </div>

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
              Chúc đại gia đình Libreria một mùa Giáng sinh an lành, ấm áp ánh đèn và tràn ngập niềm vui sum vầy — cùng nhau lật mở những trang ký ức đẹp của Mùa 8.
            </p>
          </div>

          {/* Right Floating Preview Card */}
          <aside className="hero-aside">
            <button
              type="button"
              className="hero-aside-card"
              onClick={() => setActivePhoto(0)}
              aria-label="Xem ảnh sự kiện Dệt Sắc Đan Mây"
            >
              <img src="/images/tran-quoc-toan-01.jpg" alt="Sự kiện Dệt Sắc Đan Mây" />
              <span className="aside-arrow" aria-hidden="true">↗</span>
            </button>
            <div className="hero-aside-meta micro">
              <span>DỆT SẮC ĐAN MÂY</span>
              <span className="text-gold">✦ MÙA 8</span>
            </div>
          </aside>
        </div>

        {/* Scroll Cue */}
        <button
          type="button"
          className="scroll-cue"
          onClick={() => scrollToSection('#intro')}
          aria-label="Cuộn xuống"
        >
          <span className="micro">SCROLL TO ENTER</span>
          <span className="scroll-cue-circle" aria-hidden="true">↓</span>
        </button>
      </section>

      {/* Section 1: Intro Editorial Christmas Greeting */}
      <section id="intro" className="intro section-pad">
        <div className="shell intro-grid">
          <div className="eyebrow micro">✦ LỜI CHÚC GIÁNG SINH</div>
          <div className="intro-content">
            <h2 className="intro-headline">
              GIÁNG SINH AN LÀNH.{' '}
              <span className="text-ember">MÙA ĐÔNG ẤM ÁP TÌNH THƯƠNG.</span>
            </h2>
            <p className="intro-note">
              Khi chuông Giáng sinh ngân vang giữa tiết trời se lạnh cuối năm, trang lưu bút này gửi lời chúc bình an và tri ân sâu sắc tới từng thành viên, thầy cô và các em nhỏ đã cùng Libreria Project Mùa 8 tạo nên những kỷ niệm rực rỡ.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: 3-Column Christmas Spirit Grid */}
      <section id="method" className="features section-pad">
        <div className="shell">
          <div className="section-head">
            <div>
              <div className="eyebrow micro">✦ TINH THẦN GIÁNG SINH MÙA 8</div>
              <h2 className="section-title">NHỮNG MÓN QUÀ TỪ TRÁI TIM.</h2>
            </div>
            <p className="section-lead">
              Mỗi sự kiện của Libreria là một ngọn nến nhỏ góp phần thắp sáng mùa đông — mang theo tri thức, sự lắng nghe và hơi ấm sẻ chia.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-symbol" aria-hidden="true">
                <span className="symbol-ring" />
                <span className="symbol-core">✦ 01</span>
              </div>
              <div className="feature-meta micro">01 / QUÀ TẶNG TRI THỨC</div>
              <h3>MANG TRANG SÁCH MỚI</h3>
              <p>Góp nhặt từng đầu sách hay như món quà Giáng sinh sớm, mở ra những chân trời mới cho các em nhỏ.</p>
            </article>

            <article className="feature-card">
              <div className="feature-symbol" aria-hidden="true">
                <span className="symbol-ring" />
                <span className="symbol-core">✦ 02</span>
              </div>
              <div className="feature-meta micro">02 / ĐÊM ĐÔNG ẤM ÁP</div>
              <h3>SẺ CHIA YÊU THƯƠNG</h3>
              <p>Những cái nắm tay, tiếng cười giòn tan và ánh mắt rạng rỡ đủ sức sưởi ấm cả một mùa lễ hội.</p>
            </article>

            <article className="feature-card">
              <div className="feature-symbol" aria-hidden="true">
                <span className="symbol-ring" />
                <span className="symbol-core">✦ 03</span>
              </div>
              <div className="feature-meta micro">03 / LƯU BÚT GIÁNG SINH</div>
              <h3>KÝ ỨC MÙA 8</h3>
              <p>Gói ghém trọn vẹn các sự kiện — mở đầu bằng Dệt Sắc Đan Mây — thành kỷ vật mùa đông cho đại gia đình Libreria.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 3: Warm Winter Snow Sticky Showcase — Event 01: Dệt Sắc Đan Mây (2 school stops) */}
      <section id="places" className="showcase section-pad">
        <div className="shell showcase-layout">
          <div className="showcase-sticky">
            <div className="showcase-frame">
              <img src={showcaseStops[activePhase].src} alt={showcaseStops[activePhase].title} />
              <div className="showcase-scrim" />
              <div className="showcase-caption micro">
                <span>SỰ KIỆN 01 // DỆT SẮC ĐAN MÂY</span>
                <span>{showcaseStops[activePhase].label}</span>
              </div>
            </div>
          </div>

          <div className="showcase-steps">
            {showcaseStops.map((stop, idx) => (
              <div
                key={stop.id}
                className={`showcase-step ${activePhase === idx ? 'is-active' : ''}`}
                onMouseEnter={() => setActivePhase(idx)}
                onClick={() => setActivePhase(idx)}
              >
                <div className="step-label">{stop.label}</div>
                <h3>{stop.title}</h3>
                <p>{stop.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Horizontal Events & Memory Gallery */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <MemoryJourney onOpen={setActivePhoto} />
      </Suspense>

      {/* Section 5: Coda & Echo Vale Christmas Footer */}
      <section ref={codaRef} id="coda" className="echo-coda">
        <div className="shell coda-inner">
          <figure className="echo-group-showcase">
            <img src={groupPhoto.src} alt={groupPhoto.alt} loading="lazy" />
            <div className="showcase-caption">
              <span className="micro text-gold">✦ MERRY CHRISTMAS · LIBRERIA MÙA 8</span>
              <h3>CÙNG NHAU, ĐÓN MỘT MÙA GIÁNG SINH AN LÀNH & ẤM ÁP.</h3>
            </div>
          </figure>

          <div className="coda-narrative">
            <div className="eyebrow micro">✦ CODA // MERRY CHRISTMAS</div>
            <h2 className="coda-heading">
              GIÁNG SINH AN LÀNH, <span className="text-ember">LIBRERIA MÙA 8.</span>
            </h2>
            <div className="coda-credits">
              <p>Gửi các em nhỏ — mong những trang sách luôn thắp sáng ước mơ trong mùa lễ hội.</p>
              <p>Gửi thầy cô, gia đình và những tấm lòng thơm thảo đã đón Libreria bằng sự dịu dàng.</p>
              <p>Gửi từng tình nguyện viên đã góp một đốm lửa nhỏ để sưởi ấm đêm đông.</p>
            </div>
          </div>
        </div>

        <footer className="echo-footer">
          <div className="shell">
            <div className="footer-grid">
              <div className="footer-brand">
                <div className="brand">
                  <img className="brand-logo-img" src="/images/jingle-bear-logo.jpg" alt="Jingle Bear — Libreria Project" />
                  <span className="micro">LIBRERIA PROJECT · MÙA 8</span>
                </div>
                <p>Chúc đại gia đình Libreria một mùa Giáng sinh an lành và một năm mới đầy ắp những câu chuyện đẹp.</p>
              </div>
              <div className="footer-col">
                <span className="micro footer-col-title">KHÁM PHÁ</span>
                <a href="#intro">Lời chúc Giáng sinh</a>
                <a href="#method">Tinh thần Mùa 8</a>
                <a href="#places">Dệt Sắc Đan Mây</a>
              </div>
              <div className="footer-col">
                <span className="micro footer-col-title">SỰ KIỆN</span>
                <a href="#journey">Dệt Sắc Đan Mây (2 điểm trường)</a>
                <a href="#coda">Khung hình tập thể</a>
              </div>
              <div className="footer-col">
                <span className="micro footer-col-title">MÙA LỄ HỘI</span>
                <span>Libreria Project Mùa 8</span>
                <span className="text-gold">✦ 24.12 · MERRY CHRISTMAS</span>
                <span>21°01′ N // 105°51′ E</span>
              </div>
            </div>

            <div className="footer-bottom micro">
              <span>© 2026 LIBRERIA PROJECT MÙA 8</span>
              <span>MERRY CHRISTMAS // WARMTH & STORIES</span>
            </div>
          </div>
        </footer>
      </section>

      {/* Interactive Lightbox */}
      <Suspense fallback={null}>
        <PhotoLightbox photo={currentPhoto} onClose={closeLightbox} onStep={stepLightbox} />
      </Suspense>
    </main>
  );
}
