import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { groupPhoto, memories } from './data/memories';
import { useLenis } from './lib/useLenis';
const ParticleField = lazy(() => import('./components/ParticleField').then((module) => ({ default: module.ParticleField })));
const MemoryJourney = lazy(() => import('./components/MemoryJourney').then((module) => ({ default: module.MemoryJourney })));
const PhotoLightbox = lazy(() => import('./components/PhotoLightbox').then((module) => ({ default: module.PhotoLightbox })));
const VisualFallback = () => <div className="visual-fallback" aria-hidden="true" />;
const useSmoothScroll = import.meta.env.VITE_DISABLE_MOTION !== '1';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  if (useSmoothScroll) useLenis();
  const [activePhoto, setActivePhoto] = useState<number | null>(null);
  const intro = useRef<HTMLElement>(null);
  const coda = useRef<HTMLElement>(null);
  const closeLightbox = useCallback(() => setActivePhoto(null), []);
  const stepLightbox = useCallback((direction: number) => {
    setActivePhoto((current) => current === null ? null : (current + direction + memories.length) % memories.length);
  }, []);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const opening = gsap.timeline({ defaults: { ease: 'power3.out' } });
      opening.fromTo('.intro-kicker', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9 })
        .fromTo('.intro-title span', { yPercent: 115, rotateX: -18 }, { yPercent: 0, rotateX: 0, duration: 1.25, stagger: 0.13 }, '-=.55')
        .fromTo('.intro-subtitle, .intro-note', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.15 }, '-=.48');
      gsap.fromTo('.intro-sleigh', { xPercent: -125, y: 28, opacity: 0 }, { xPercent: 0, y: 0, opacity: 0.94, duration: 2.2, ease: 'power3.out', delay: 0.7 });
      gsap.fromTo('.intro-content', { yPercent: 0, scale: 1, opacity: 1 }, {
        yPercent: -12, scale: 0.94, opacity: 0.15, ease: 'none',
        scrollTrigger: { trigger: intro.current, start: 'top top', end: 'bottom top', scrub: 0.8 },
      });
      gsap.fromTo('.coda-content', { opacity: 0, y: 52 }, {
        opacity: 1, y: 0, ease: 'none',
        scrollTrigger: { trigger: coda.current, start: 'top 70%', end: 'center center', scrub: 0.9 },
      });
      gsap.fromTo('.credit-line', { opacity: 0, y: 24 }, {
        opacity: 1, y: 0, stagger: 0.16, ease: 'power2.out',
        scrollTrigger: { trigger: coda.current, start: 'center center', end: 'bottom bottom', scrub: 0.75 },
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
    <main>
      <div className="film-grain" aria-hidden="true" />
      <header className="masthead"><a href="#home" aria-label="Libreria Project Mùa 8">LIBRERIA <span>PROJECT</span></a><span>MÙA 8 <i>·</i> THƯ GỬI MÙA ĐÔNG</span></header>

      <section ref={intro} className="intro" id="home">
        <Suspense fallback={<VisualFallback />}><ParticleField density={1150} /></Suspense>
        <div className="intro-orbit orbit-one" /><div className="intro-orbit orbit-two" />
        <img className="intro-sleigh" src="/images/santa-sleigh.gif" alt="" aria-hidden="true" />
        <div className="intro-content">
          <p className="intro-kicker"><span className="tiny-star">✳</span> MỘT LỜI NHẮN GỬI, GIỮA MÙA ĐÔNG</p>
          <h1 className="intro-title"><span>Những trang</span><span className="title-second">đầy <em>ánh sáng.</em></span></h1>
          <p className="intro-subtitle">Một mùa trao đi, và những điều ấm áp còn ở lại.</p>
          <p className="intro-note">LỜI TRI ÂN & CHÚC GIÁNG SINH <i>·</i> LIBRERIA PROJECT MÙA 8</p>
        </div>
        <div className="scroll-cue"><span>CUỘN ĐỂ MỞ TRANG</span><i /></div>
        <div className="intro-coordinate">21°01′ N<br />105°51′ E</div>
      </section>

      <section className="interlude">
        <span className="interlude-mark">01 — 02</span>
        <p>Có những món quà<br />không nằm trong <em>hộp giấy.</em></p>
        <span className="interlude-foot">CHÚNG MÌNH ĐÃ TÌM THẤY CHÚNG TRONG NHỮNG TRANG SÁCH</span>
      </section>

      <Suspense fallback={<section className="journey journey-fallback"><div className="fallback-memory"><span>DỆT SẮC ĐAN MÂY</span><h2>Những trang<br />đã đi qua.</h2>{memories.map((photo) => <img key={photo.id} src={photo.src} alt={photo.alt} loading="lazy" />)}<img src={groupPhoto.src} alt={groupPhoto.alt} loading="lazy" /></div></section>}><MemoryJourney onOpen={setActivePhoto} /></Suspense>

      <section className="chapter-bridge" aria-label="Một lời cảm ơn">
        <Suspense fallback={<VisualFallback />}><ParticleField density={420} warm /></Suspense>
        <div className="bridge-content"><span>MỘT ĐIỀU MUỐN GIỮ LẠI</span><p>Đằng sau mỗi trang sách<br />là <em>một người đã ở đó.</em></p><i>✳</i></div>
      </section>

      <section className="coda" ref={coda}>
        <Suspense fallback={<VisualFallback />}><ParticleField density={1050} warm /></Suspense>
        <div className="coda-halo" />
        <div className="coda-content">
          <span className="coda-eyebrow">GỬI NHỮNG NGƯỜI ĐÃ CÙNG VIẾT NÊN MÙA NÀY</span>
          <h2 className="coda-title">Cảm ơn vì<br /><em>đã cùng ở đây.</em></h2>
          <div className="credits">
            <p className="credit-line">Gửi các em nhỏ — mong những trang sách luôn mở ra những chân trời mới.</p>
            <p className="credit-line">Gửi thầy cô, gia đình và những người đã đón Libreria bằng sự dịu dàng.</p>
            <p className="credit-line">Gửi từng thành viên đã góp một điều nhỏ bé để làm nên điều có ý nghĩa.</p>
          </div>
          <p className="christmas-wish">Chúc bạn một mùa Giáng sinh ấm lành,<br />và một năm mới đầy những câu chuyện đẹp.</p>
          <span className="coda-signoff">VỚI TẤT CẢ SỰ BIẾT ƠN <i>✳</i> LIBRERIA PROJECT MÙA 8</span>
        </div>
        <div className="coda-baseline"><span>MỖI TRANG SÁCH, MỘT CHÂN TRỜI.</span><span>HẾT MỘT CHƯƠNG <i>·</i> CHƯA HẾT CÂU CHUYỆN</span></div>
      </section>
      <footer className="footer"><span>LIBRERIA PROJECT <i>·</i> MÙA 8</span><span>MỘT KỶ NIỆM ĐƯỢC GIỮ LẠI BẰNG TÌNH YÊU.</span><a href="https://tenor.com/view/merry-christmas-santa-claus-reindeer-sleigh-gif-15172082" target="_blank" rel="noreferrer">GIF: Tenor</a></footer>
      <Suspense fallback={null}><PhotoLightbox photo={currentPhoto} onClose={closeLightbox} onStep={stepLightbox} /></Suspense>
    </main>
  );
}
