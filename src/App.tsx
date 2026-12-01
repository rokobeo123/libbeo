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

const peekScenes = [
  {
    id: 'tqt',
    label: 'TRẦN QUỐC TOẢN',
    sub: '07–08.10 // HÀ NỘI',
    src: '/images/tran-quoc-toan-01.jpg',
    photoIndex: 0,
  },
  {
    id: 'vp',
    label: 'VĨNH PHÚC',
    sub: '16.10 // ĐIỂM TRƯỜNG',
    src: '/images/vinh-phuc-01.jpg',
    photoIndex: 2,
  },
  {
    id: 'sumvay',
    label: 'SUM VẦY MÙA 8',
    sub: '24.12 // GIÁNG SINH',
    src: groupPhoto.src,
    photoIndex: 0,
  },
];

const showcasePhases = [
  {
    id: 'phase-a',
    label: 'CHẶNG A / 07–08.10',
    title: 'TIỂU HỌC TRẦN QUỐC TOẢN.',
    body: 'Những trang sách đầu tiên được mở ra giữa tiếng cười giòn tan, ánh mắt háo hức và những cánh tay bé nhỏ giơ cao trong buổi sáng đầu thu.',
    src: '/images/tran-quoc-toan-01.jpg',
  },
  {
    id: 'phase-b',
    label: 'CHẶNG B / 16.10',
    title: 'TIỂU HỌC VĨNH PHÚC.',
    body: 'Hành trình tiếp nối với những phần quà nhỏ, góc đọc thân thương và sự đón tiếp dịu dàng từ thầy cô cùng các em học sinh.',
    src: '/images/vinh-phuc-01.jpg',
  },
  {
    id: 'phase-c',
    label: 'CHẶNG C / MÙA ĐÔNG',
    title: 'KHÉP LẠI TRONG HƠI ẤM SUM VẦY.',
    body: 'Khi gió mùa đông về và chuông Giáng sinh ngân vang, Dệt Sắc Đan Mây trở thành một phần ký ức đẹp mà đại gia đình Libreria mang theo.',
    src: groupPhoto.src,
  },
];

export default function App() {
  if (useSmoothScroll) useLenis();
  const [activePhoto, setActivePhoto] = useState<number | null>(null);
  const [activePeek, setActivePeek] = useState(0);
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
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.75 } });
      tl.from('.hero-topbar', { y: -12, duration: 0.55 })
        .from('.hero-copy .eyebrow', { y: 12, duration: 0.5 }, '-=0.35')
        .from('.hero-heading .echo-front-line', { yPercent: 28, stagger: 0.08, duration: 0.65 }, '-=0.35')
        .from('.hero-description', { y: 12, duration: 0.5 }, '-=0.35')
        .from('.hero-foot-item', { y: 12, stagger: 0.05, duration: 0.45 }, '-=0.3')
        .from('.hero-aside, .hero-peek', { y: 16, stagger: 0.08, duration: 0.55 }, '-=0.4');

      gsap.to('.hero-shell', {
        scale: 1.03,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });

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
  const currentPeek = peekScenes[activePeek];

  return (
    <main className="echo-vale-theme">
      <div className="noise" aria-hidden="true" />

      {/* Fixed Minimalist Top Navigation */}
      <header className={`site-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="shell nav-inner">
          <a href="#home" className="brand" aria-label="Libreria Project Mùa 8">
            <span className="brand-mark" aria-hidden="true" />
            <span className="micro">LIBRERIA MÙA 8</span>
          </a>

          <nav className="nav-links" aria-label="Điều hướng chính">
            <a href="#intro" onClick={(e) => { e.preventDefault(); scrollToSection('#intro'); }}>LỜI CHÚC</a>
            <a href="#method" onClick={(e) => { e.preventDefault(); scrollToSection('#method'); }}>TINH THẦN</a>
            <a href="#places" onClick={(e) => { e.preventDefault(); scrollToSection('#places'); }}>KÝ ỨC</a>
            <a href="#journey" onClick={(e) => { e.preventDefault(); scrollToSection('#journey'); }}>HÀNH TRÌNH</a>
            <button
              type="button"
              className="nav-cta"
              onClick={() => scrollToSection('#coda')}
            >
              <span className="micro">MERRY CHRISTMAS</span>
              <span className="cta-dot" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </header>

      {/* Framed Portal Hero with Full-Bleed Santa Sleigh GIF Background */}
      <section ref={heroRef} className="echo-hero" id="home">
        <img className="hero-sleigh-bg" src="/images/santa-sleigh.gif" alt="" aria-hidden="true" />
        <div className="hero-bg-scrim" aria-hidden="true" />
        <ParticleField density={1200} />

        <div className="hero-shell">
          <div className="hero-gridlines" aria-hidden="true" />

          {/* Card Internal Topbar */}
          <div className="hero-topbar">
            <span className="micro">WINTER LOG / MÙA 8</span>
            <div className="hero-topbar-links">
              <button type="button" onClick={() => scrollToSection('#intro')}>LỜI CHÚC</button>
              <button type="button" onClick={() => scrollToSection('#places')}>DỆT SẮC ĐAN MÂY</button>
              <button type="button" onClick={() => scrollToSection('#journey')}>HÀNH TRÌNH</button>
              <button type="button" onClick={() => scrollToSection('#coda')}>SUM VẦY</button>
            </div>
            <span className="micro">21° N / 105° E</span>
          </div>

          {/* Giant Background Watermark */}
          <div className="hero-word" aria-hidden="true">christmas</div>

          {/* Left Hero Copy */}
          <div className="hero-copy">
            <div className="eyebrow micro">
              LIBRERIA PROJECT · MÙA 8 — MERRY CHRISTMAS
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
              Gửi lời chúc Giáng sinh an lành và ấm áp đến đại gia đình Libreria — cùng nhau mở lại cuốn lưu bút mùa đông và hành trình ký ức Dệt Sắc Đan Mây.
            </p>
          </div>

          {/* Right Floating Preview Card */}
          <aside className="hero-aside">
            <button
              type="button"
              className="hero-aside-card"
              onClick={() => setActivePhoto(currentPeek.photoIndex)}
              aria-label={`Xem ảnh ${currentPeek.label}`}
            >
              <img src={currentPeek.src} alt={currentPeek.label} />
              <span className="aside-arrow" aria-hidden="true">↗</span>
            </button>
            <div className="hero-aside-meta micro">
              <span>{currentPeek.label}</span>
              <span>{currentPeek.sub}</span>
            </div>
          </aside>

          {/* 4-Column Bottom Chapters Tracker */}
          <div className="hero-foot">
            <button type="button" className="hero-foot-item" onClick={() => scrollToSection('#journey')}>
              <span className="foot-id">A</span>
              <span className="foot-desc">07.10 — Ký ức Dệt Sắc Đan Mây: khởi hành tại Trần Quốc Toản.</span>
            </button>
            <button type="button" className="hero-foot-item" onClick={() => scrollToSection('#journey')}>
              <span className="foot-id">B</span>
              <span className="foot-desc">08.10 — Lớp học bừng sáng với những nụ cười rạng rỡ.</span>
            </button>
            <button type="button" className="hero-foot-item" onClick={() => scrollToSection('#journey')}>
              <span className="foot-id">C</span>
              <span className="foot-desc">16.10 — Hơi ấm kết nối tại điểm trường Vĩnh Phúc.</span>
            </button>
            <button type="button" className="hero-foot-item" onClick={() => scrollToSection('#coda')}>
              <span className="foot-id">D</span>
              <span className="foot-desc">24.12 — Khung hình sum vầy khép lại mùa đông yêu thương.</span>
            </button>
          </div>

          {/* 3-Card Featured Places Switcher */}
          <div className="hero-peek" role="tablist" aria-label="Chọn điểm dừng xem nhanh">
            {peekScenes.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={activePeek === idx}
                className={`peek-card ${activePeek === idx ? 'is-active' : ''}`}
                onClick={() => setActivePeek(idx)}
              >
                <img src={scene.src} alt={scene.label} />
                <div className="peek-overlay" />
                <span className="peek-label micro">
                  {activePeek === idx && <i className="peek-dot" />}
                  {scene.label}
                </span>
              </button>
            ))}
          </div>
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

      {/* Section 1: Intro Editorial Statement */}
      <section id="intro" className="intro section-pad">
        <div className="shell intro-grid">
          <div className="eyebrow micro">LỜI CHÚC MÙA ĐÔNG</div>
          <div className="intro-content">
            <h2 className="intro-headline">
              MỘT MÙA GIÁNG SINH AN LÀNH.{' '}
              <span className="text-ember">MỘT HÀNH TRÌNH ĐÁNG NHỚ.</span>
            </h2>
            <p className="intro-note">
              Giữa những ngày cuối năm se lạnh, trang lưu bút này gửi lời tri ân tới từng thành viên, thầy cô và các em nhỏ đã cùng Libreria Project Mùa 8 viết nên chương ký ức mang tên Dệt Sắc Đan Mây.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: 3-Column Spirit Grid */}
      <section id="method" className="features section-pad">
        <div className="shell">
          <div className="section-head">
            <div>
              <div className="eyebrow micro">TINH THẦN MÙA 8</div>
              <h2 className="section-title">ĐƯỢC DỆT NÊN TỪ NHỮNG ĐIỀU GIẢN DỊ.</h2>
            </div>
            <p className="section-lead">
              Mỗi chuyến đi của Libreria không chỉ mang theo sách vở, mà còn gói ghém sự lắng nghe, lòng kiên nhẫn và niềm vui sum vầy dịp Giáng sinh.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-symbol" aria-hidden="true">
                <span className="symbol-ring" />
                <span className="symbol-core">01</span>
              </div>
              <div className="feature-meta micro">01 / TRANG SÁCH</div>
              <h3>MANG TRI THỨC</h3>
              <p>Góp nhặt từng đầu sách hay, mở ra những chân trời mới cho các em nhỏ vùng cao trước thềm năm mới.</p>
            </article>

            <article className="feature-card">
              <div className="feature-symbol" aria-hidden="true">
                <span className="symbol-ring" />
                <span className="symbol-core">02</span>
              </div>
              <div className="feature-meta micro">02 / HƠI ẤM</div>
              <h3>SẺ CHIA YÊU THƯƠNG</h3>
              <p>Những phần quà nhỏ, cái nắm tay và ánh mắt rạng rỡ đủ sức sưởi ấm cả một mùa đông dài.</p>
            </article>

            <article className="feature-card">
              <div className="feature-symbol" aria-hidden="true">
                <span className="symbol-ring" />
                <span className="symbol-core">03</span>
              </div>
              <div className="feature-meta micro">03 / KÝ ỨC</div>
              <h3>DỆT SẮC ĐAN MÂY</h3>
              <p>Lưu giữ trọn vẹn từng khung hình đáng nhớ của Mùa 8 như một món quà Giáng sinh dành riêng cho nhau.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 3: Light Sage-Stone Sticky Showcase */}
      <section id="places" className="showcase section-pad">
        <div className="shell showcase-layout">
          <div className="showcase-sticky">
            <div className="showcase-frame">
              <img src={showcasePhases[activePhase].src} alt={showcasePhases[activePhase].title} />
              <div className="showcase-scrim" />
              <div className="showcase-caption micro">
                <span>KÝ ỨC MÙA 8 // DỆT SẮC ĐAN MÂY</span>
                <span>{showcasePhases[activePhase].label}</span>
              </div>
            </div>
          </div>

          <div className="showcase-steps">
            {showcasePhases.map((phase, idx) => (
              <div
                key={phase.id}
                className={`showcase-step ${activePhase === idx ? 'is-active' : ''}`}
                onMouseEnter={() => setActivePhase(idx)}
                onClick={() => setActivePhase(idx)}
              >
                <div className="step-label">{phase.label}</div>
                <h3>{phase.title}</h3>
                <p>{phase.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Horizontal Living Atlas (Memory Journey) */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <MemoryJourney onOpen={setActivePhoto} />
      </Suspense>

      {/* Section 5: 4-Column Timeline */}
      <section id="timeline" className="timeline section-pad">
        <div className="shell">
          <div className="section-head">
            <div>
              <div className="eyebrow micro">DÒNG THỜI GIAN</div>
              <h2 className="section-title">NHỮNG DẤU MỐC KHÔNG QUÊN.</h2>
            </div>
          </div>

          <div className="timeline-grid">
            <div className="timeline-step">
              <span className="timeline-node" aria-hidden="true" />
              <div className="timeline-tag micro">07.10 / KHỞI HÀNH</div>
              <h3>Trần Quốc Toản</h3>
              <p>Chuyến xe đầu tiên lăn bánh, mang theo những thùng sách và sự háo hức của cả đội ngũ.</p>
            </div>
            <div className="timeline-step">
              <span className="timeline-node" aria-hidden="true" />
              <div className="timeline-tag micro">08.10 / LỚP HỌC</div>
              <h3>Trang sách mở ra</h3>
              <p>Những giờ đọc chung đầy ắp tiếng cười và những cánh tay bé nhỏ giơ cao.</p>
            </div>
            <div className="timeline-step">
              <span className="timeline-node" aria-hidden="true" />
              <div className="timeline-tag micro">16.10 / VĨNH PHÚC</div>
              <h3>Chặng dừng thứ hai</h3>
              <p>Tiếp tục lan tỏa hơi ấm, trao quà và lưu lại những khoảnh khắc dịu dàng.</p>
            </div>
            <div className="timeline-step">
              <span className="timeline-node" aria-hidden="true" />
              <div className="timeline-tag micro">24.12 / GIÁNG SINH</div>
              <h3>Thư gửi mùa đông</h3>
              <p>Gói trọn hành trình Dệt Sắc Đan Mây thành lời chúc Merry Christmas ấm áp.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Coda & Echo Vale Footer */}
      <section ref={codaRef} id="coda" className="echo-coda">
        <div className="shell coda-inner">
          <figure className="echo-group-showcase">
            <img src={groupPhoto.src} alt={groupPhoto.alt} loading="lazy" />
            <div className="showcase-caption">
              <span className="micro">MERRY CHRISTMAS · LIBRERIA MÙA 8</span>
              <h3>CÙNG NHAU, LƯU GIỮ MỘT MÙA GIÁNG SINH ẤM ÁP.</h3>
            </div>
          </figure>

          <div className="coda-narrative">
            <div className="eyebrow micro">CODA // MERRY CHRISTMAS</div>
            <h2 className="coda-heading">
              GIÁNG SINH AN LÀNH, <span className="text-ember">LIBRERIA MÙA 8.</span>
            </h2>
            <div className="coda-credits">
              <p>Gửi các em nhỏ — mong những trang sách luôn mở ra những chân trời mới.</p>
              <p>Gửi thầy cô, gia đình và những tấm lòng thơm thảo đã đón Libreria bằng sự dịu dàng.</p>
              <p>Gửi từng tình nguyện viên đã góp một đốm lửa nhỏ để sưởi ấm mùa đông.</p>
            </div>
          </div>
        </div>

        <footer className="echo-footer">
          <div className="shell">
            <div className="footer-grid">
              <div className="footer-brand">
                <div className="brand">
                  <span className="brand-mark" aria-hidden="true" />
                  <span className="micro">LIBRERIA PROJECT · MÙA 8</span>
                </div>
                <p>Một mùa Giáng sinh an lành và một năm mới đầy ắp những câu chuyện đẹp cùng đại gia đình Libreria.</p>
              </div>
              <div className="footer-col">
                <span className="micro footer-col-title">KHÁM PHÁ</span>
                <a href="#intro">Lời chúc mùa đông</a>
                <a href="#method">Tinh thần Mùa 8</a>
                <a href="#places">Dệt Sắc Đan Mây</a>
              </div>
              <div className="footer-col">
                <span className="micro footer-col-title">KÝ ỨC</span>
                <a href="#journey">Trần Quốc Toản</a>
                <a href="#journey">Vĩnh Phúc</a>
                <a href="#coda">Khung hình tập thể</a>
              </div>
              <div className="footer-col">
                <span className="micro footer-col-title">GHI NHẬN</span>
                <span>Libreria Project Mùa 8</span>
                <span>21°01′ N // 105°51′ E</span>
                <a href="https://tenor.com/view/merry-christmas-santa-claus-reindeer-sleigh-gif-15172082" target="_blank" rel="noreferrer">
                  Background GIF: Tenor ↗
                </a>
              </div>
            </div>

            <div className="footer-bottom micro">
              <span>© 2026 LIBRERIA PROJECT MÙA 8</span>
              <span>MERRY CHRISTMAS // BUILT WITH WARMTH</span>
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
