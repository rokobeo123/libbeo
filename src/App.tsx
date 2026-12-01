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

export default function App() {
  if (useSmoothScroll) useLenis();
  const [activePhoto, setActivePhoto] = useState<number | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const codaRef = useRef<HTMLElement>(null);

  const closeLightbox = useCallback(() => setActivePhoto(null), []);
  const stepLightbox = useCallback((direction: number) => {
    setActivePhoto((current) => (current === null ? null : (current + direction + memories.length) % memories.length));
  }, []);

  const scrollToJourney = () => {
    const journeyEl = document.querySelector('.journey');
    if (journeyEl) {
      journeyEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      // Echo Vale entrance animation
      const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.7 } });
      tl.from('.echo-overline', { y: 10, duration: 0.5 })
        .from('.hero-heading span', { yPercent: 40, stagger: 0.08, duration: 0.6 }, '-=0.3')
        .from('.hero-description', { y: 10, duration: 0.5 }, '-=0.3')
        .from('.echo-tracker-item', { y: 12, stagger: 0.06, duration: 0.5 }, '-=0.3')
        .from('.portal-frame', { scale: 0.95, duration: 0.8 }, '-=0.5');

      // Parallax scroll on hero content
      gsap.to('.hero-content', {
        y: -50,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: 0.7 },
      });

      // Coda entrance
      gsap.from('.coda-inner', {
        opacity: 0,
        y: 40,
        duration: 0.9,
        scrollTrigger: { trigger: codaRef.current, start: 'top 75%', end: 'center center', scrub: 0.8 },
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
      <div className="film-grain" aria-hidden="true" />

      {/* Top Header */}
      <header className="echo-masthead">
        <a href="#home" className="brand-logo" aria-label="Libreria Project Mùa 8">
          LIBRERIA <span>PROJECT</span>
        </a>
        <div className="masthead-badge">
          <span>MÙA 8 // MERRY CHRISTMAS</span>
        </div>
      </header>

      {/* Echo Vale Landing Hero */}
      <section ref={heroRef} className="echo-hero" id="home">
        <ParticleField density={1400} />

        <img className="hero-sleigh-bg" src="/images/santa-sleigh.gif" alt="" aria-hidden="true" />
        <div className="hero-bg-scrim" aria-hidden="true" />

        <div className="echo-hero-container">
          {/* Left Column: Typography & Narrative */}
          <div className="hero-content">
            <div className="echo-overline">
              <span className="dash">——</span> LIBRERIA PROJECT · MÙA 8 — MERRY CHRISTMAS
            </div>

            <h1 className="hero-heading">
              <span>MERRY</span>
              <span className="text-glow">CHRISTMAS.</span>
            </h1>

            <p className="hero-description">
              Gửi lời chúc Giáng sinh an lành và ấm áp đến đại gia đình Libreria — cùng nhau mở lại cuốn lưu bút mùa đông và hành trình ký ức Dệt Sắc Đan Mây.
            </p>

            {/* Echo Vale 4-Column Chapters Tracker */}
            <div className="echo-tracker">
              <button type="button" className="echo-tracker-item" onClick={scrollToJourney}>
                <span className="tracker-id">A</span>
                <span className="tracker-name">Trần Quốc Toản</span>
                <span className="tracker-desc">07.10 — Ký ức Dệt Sắc Đan Mây: khởi hành trang sách giữa ngàn sương mây.</span>
              </button>
              <button type="button" className="echo-tracker-item" onClick={scrollToJourney}>
                <span className="tracker-id">B</span>
                <span className="tracker-name">Lớp học bừng sáng</span>
                <span className="tracker-desc">08.10 — Nụ cười rạng rỡ và những cánh tay bé nhỏ giơ cao.</span>
              </button>
              <button type="button" className="echo-tracker-item" onClick={scrollToJourney}>
                <span className="tracker-id">C</span>
                <span className="tracker-name">Vĩnh Phúc</span>
                <span className="tracker-desc">16.10 — Hơi ấm kết nối cùng những món quà chan chứa.</span>
              </button>
              <button type="button" className="echo-tracker-item" onClick={scrollToJourney}>
                <span className="tracker-id">D</span>
                <span className="tracker-name">Giáng sinh Sum vầy</span>
                <span className="tracker-desc">Mùa 8 — Khung hình tập thể lưu giữ trọn vẹn yêu thương.</span>
              </button>
            </div>
          </div>

          {/* Right Column: Architectural Glowing Portal */}
          <div className="portal-frame" aria-hidden="true">
            <div className="portal-ring portal-ring-outer" />
            <div className="portal-ring portal-ring-inner" />
            <div className="portal-window">
              <img src="/images/tran-quoc-toan-01.jpg" alt="" className="portal-bg" />
              <div className="portal-glass-overlay" />
              <div className="portal-center-cross" />
            </div>
            <div className="portal-caption">
              <span>21°01′ N // 105°51′ E</span>
              <span>MERRY CHRISTMAS · MÙA 8</span>
            </div>
          </div>
        </div>

        {/* Scroll Cue Indicator */}
        <div className="echo-scroll-cue">
          <span>SCROLL TO ENTER</span>
          <span className="arrow-down">↓</span>
        </div>
      </section>

      {/* Horizontal Journey Scroller */}
      <Suspense fallback={<div className="journey-fallback" />}>
        <MemoryJourney onOpen={setActivePhoto} />
      </Suspense>

      {/* Coda & Finale Section */}
      <section ref={codaRef} className="echo-coda">
        <div className="coda-inner">
          <figure className="echo-group-showcase">
            <img src={groupPhoto.src} alt={groupPhoto.alt} loading="lazy" />
            <div className="showcase-caption">
              <span>MERRY CHRISTMAS · LIBRERIA MÙA 8</span>
              <h3>CÙNG NHAU, LƯU GIỮ MỘT MÙA GIÁNG SINH ẤM ÁP.</h3>
            </div>
          </figure>

          <div className="coda-narrative">
            <h2 className="coda-title">Cảm ơn vì <em>đã cùng ở đây.</em></h2>
            <div className="coda-credits">
              <p>Gửi các em nhỏ — mong những trang sách luôn mở ra những chân trời mới.</p>
              <p>Gửi thầy cô, gia đình và những tấm lòng thơm thảo đã đón Libreria bằng sự dịu dàng.</p>
              <p>Gửi từng tình nguyện viên đã góp một đốm lửa nhỏ để sưởi ấm mùa đông.</p>
            </div>
            <p className="coda-wish">
              Chúc bạn một mùa Giáng sinh an lành,<br />và một năm mới đầy những câu chuyện đẹp.
            </p>
          </div>
        </div>

        <footer className="echo-footer">
          <span>LIBRERIA PROJECT <i>·</i> MÙA 8</span>
          <span>MERRY CHRISTMAS — MỘT KỶ NIỆM ĐƯỢC GIỮ LẠI BẰNG TÌNH YÊU.</span>
          <a href="https://tenor.com/view/merry-christmas-santa-claus-reindeer-sleigh-gif-15172082" target="_blank" rel="noreferrer">
            GIF: Tenor
          </a>
        </footer>
      </section>

      {/* Interactive Lightbox */}
      <Suspense fallback={null}>
        <PhotoLightbox photo={currentPhoto} onClose={closeLightbox} onStep={stepLightbox} />
      </Suspense>
    </main>
  );
}
