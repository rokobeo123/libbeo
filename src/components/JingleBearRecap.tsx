import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { memories } from '../data/memories';

gsap.registerPlugin(ScrollTrigger);

type Props = {
  onOpenPhoto: (index: number, sourceEl?: HTMLElement | null) => void;
};

const jinglePhotos = memories
  .map((photo, index) => ({ photo, index }))
  .filter(({ photo }) => photo.stopId === 'the-coffee-links');

const jingleHighlights = [
  {
    id: 'books',
    photoPos: 0,
    label: 'HOẠT ĐỘNG 01 · THU GOM & TRAO SÁCH',
    title: 'Gom sách cùng nhà Gấu',
    body: 'Mấy chồng sách mọi người đem tới The Coffee Links gom hết lại, gom đủ đi thiện nguyện liền',
  },
  {
    id: 'polaroid',
    photoPos: 4,
    label: 'HOẠT ĐỘNG 02 · CHỤP ẢNH POLAROID',
    title: 'Chụp Polaroid bên cây thông',
    body: 'Cuối tuần ghé quán là phải làm ngay vài tấm Polaroid ôm gấu bông với mem nhà Lib cho có không khí Noel.',
  },
  {
    id: 'gifts',
    photoPos: 2,
    label: 'HOẠT ĐỘNG 03 · QUÀ TẶNG & CERTIFICATE',
    title: 'Quà tự làm & lấy cert',
    body: 'Đi chơi về ai cũng có quà handmade cầm tay, kèm chiếc cert Jingle Bear để lưu làm kỷ niệm.',
  },
];

export function JingleBearRecap({ onOpenPhoto }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameImgRef = useRef<HTMLImageElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const [activeCard, setActiveCard] = useState(0);
  const [selectedPhotoPos, setSelectedPhotoPos] = useState(jinglePhotos.length - 1);
  const activeItem = jinglePhotos[selectedPhotoPos] || jinglePhotos[0];
  const isFirstMount = useRef(true);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.showcase-jb .showcase-kicker, .showcase-jb .showcase-chapter-title, .showcase-jb .showcase-chapter-note', {
        y: 26,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 84%', once: true },
      });
      gsap.fromTo(
        '.showcase-jb .showcase-frame',
        { y: 18, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 86%', once: true },
        }
      );
      gsap.from('.showcase-jb .showcase-step', {
        y: 22,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.6,
        ease: 'power3.out',
        clearProps: 'opacity,visibility,transform',
        scrollTrigger: { trigger: '.showcase-jb .showcase-steps', start: 'top 84%', once: true },
      });
      gsap.fromTo(
        '.showcase-jb .showcase-bg-word',
        { xPercent: -6 },
        {
          xPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        }
      );
      gsap.fromTo(
        '.showcase-jb .title-echo-shadow',
        { x: 2, y: 2 },
        {
          x: 10,
          y: 5,
          ease: 'none',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', end: 'center 20%', scrub: 0.35 },
        }
      );
      ScrollTrigger.refresh();
      gsap.fromTo(
        '.showcase-jb .showcase-progress-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.showcase-jb .showcase-steps',
            start: 'top 70%',
            end: 'bottom 65%',
            scrub: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const switchPhotoTo = (nextPos: number, nextCard?: number) => {
    if (nextPos === selectedPhotoPos && (nextCard === undefined || nextCard === activeCard)) return;
    if (nextCard !== undefined) setActiveCard(nextCard);
    if (!jinglePhotos[nextPos]) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !frameImgRef.current) {
      setSelectedPhotoPos(nextPos);
      return;
    }

    gsap.killTweensOf([frameImgRef.current, captionRef.current]);
    gsap.to([frameImgRef.current, captionRef.current], {
      autoAlpha: 0,
      y: 8,
      duration: 0.18,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: () => {
        setSelectedPhotoPos(nextPos);
      },
    });
  };

  useLayoutEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const img = frameImgRef.current;
    const cap = captionRef.current;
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
  }, [selectedPhotoPos]);

  const handleSelectHighlight = (idx: number, photoPos: number) => {
    switchPhotoTo(photoPos, idx);
  };

  return (
    <section ref={sectionRef} id="jingle-bear" className="showcase showcase-jb section-pad" aria-label="Tiền sự kiện 02 Jingle Bear">
      <div className="shell showcase-layout showcase-layout-reverse">
        <div className="showcase-steps">
          <div className="showcase-progress-track showcase-progress-track-dark" aria-hidden="true">
            <div className="showcase-progress-fill" />
          </div>
          <div className="eyebrow micro showcase-kicker">TIỀN SỰ KIỆN 02 · 05.12 · THE COFFEE LINKS</div>
          <h2 className="showcase-chapter-title">
            <span className="title-echo-wrap">
              <span className="title-echo-shadow" aria-hidden="true">Jingle</span>
              <span className="title-echo-front">Jingle</span>
            </span>
            <br />
            <em className="title-echo-wrap">
              <span className="title-echo-shadow" aria-hidden="true">Bear.</span>
              <span className="title-echo-front">Bear.</span>
            </em>
          </h2>
          <p className="showcase-chapter-note">
            Hôm 05/12 tại The Coffee Links (50 Vũ Phạm Hàm), mem nhà Gấu cùng mọi người đã có một buổi gặp mặt Giáng sinh rất vui với bàn gom sách, góc chụp Polaroid và nhiều món quà tự làm.
          </p>

          {jingleHighlights.map((item, idx) => (
            <button
              type="button"
              key={item.id}
              className={`showcase-step ${activeCard === idx ? 'is-active' : ''}`}
              onMouseEnter={() => handleSelectHighlight(idx, item.photoPos)}
              onFocus={() => handleSelectHighlight(idx, item.photoPos)}
              onClick={() => handleSelectHighlight(idx, item.photoPos)}
              aria-pressed={activeCard === idx}
            >
              <span className="step-label">{item.label}</span>
              <span className="step-heading">{item.title}</span>
              <span className="step-body">{item.body}</span>
            </button>
          ))}
        </div>

        <div className="showcase-sticky">
          <div className="showcase-bg-word" aria-hidden="true">Jingle Bear</div>
          <div className="showcase-chapter-mark" aria-hidden="true">
            02<span> / 02</span>
          </div>
          <div className="showcase-frame">
            <button
              type="button"
              className="jb-frame-trigger"
              onClick={() => onOpenPhoto(activeItem.index, frameImgRef.current)}
              aria-label={`Phóng to ảnh Jingle Bear: ${activeItem.photo.alt}`}
            >
              <img
                ref={frameImgRef}
                key={activeItem.photo.id}
                src={activeItem.photo.src}
                alt={activeItem.photo.alt}
                style={{ objectPosition: activeItem.photo.focalPoint }}
              />
              <div className="showcase-scrim" />
              <div className="showcase-caption micro" ref={captionRef}>
                <span>THE COFFEE LINKS · 05.12</span>
                <span>PHÓNG TO ↗</span>
              </div>
            </button>
          </div>

          <div className="jb-thumb-strip jb-thumb-strip-light" role="tablist" aria-label="Chọn ảnh Tiền sự kiện 02 Jingle Bear">
            {jinglePhotos.map((item, idx) => (
              <button
                key={item.photo.id}
                type="button"
                role="tab"
                aria-selected={selectedPhotoPos === idx}
                className={`jb-thumb ${selectedPhotoPos === idx ? 'is-active' : ''}`}
                onClick={() => switchPhotoTo(idx)}
                aria-label={`Xem ảnh ${idx + 1}: ${item.photo.alt}`}
              >
                <img src={item.photo.src} alt="" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
