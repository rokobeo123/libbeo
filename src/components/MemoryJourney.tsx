import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters, memories } from '../data/memories';

gsap.registerPlugin(ScrollTrigger);

type Props = { onOpen: (index: number) => void };

const stopLabelMap = ['ĐIỂM TRƯỜNG 01', 'ĐIỂM TRƯỜNG 02', 'ĐIỂM TRƯỜNG 03', 'ĐIỂM TRƯỜNG 04'];

export function MemoryJourney({ onOpen }: Props) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      const tracks = gsap.utils.toArray<HTMLElement>('.echo-track', root.current);
      const progressFill = root.current?.querySelector<HTMLElement>('.progress-fill');
      if (!tracks.length) return;

      const getMaxOffset = (el: HTMLElement) => Math.max(0, el.scrollWidth - window.innerWidth);
      const getTotalDistance = () =>
        Math.max(...tracks.map(getMaxOffset), window.innerHeight * 1.4);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${getTotalDistance()}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressFill) {
              progressFill.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      tracks.forEach((track, idx) => {
        const isLeftToRight = idx % 2 === 0;
        if (isLeftToRight) {
          // SK 1: Trái -> Phải
          tl.fromTo(
            track,
            { x: () => -getMaxOffset(track) },
            { x: 0, ease: 'none', duration: 1 },
            0
          );
        } else {
          // SK 2: Phải -> Trái
          tl.fromTo(
            track,
            { x: 0 },
            { x: () => -getMaxOffset(track), ease: 'none', duration: 1 },
            0
          );
        }
      });
    }, root);
    return () => context.revert();
  }, []);

  let photoIndex = 0;

  return (
    <section id="journey" ref={root} className="journey echo-journey" aria-label="Các sự kiện ký ức Libreria Mùa 8">
      <div className="journey-track-header">
        <div className="header-badge">
          <span className="dot" />
          <span className="micro">CÁC SỰ KIỆN // LIBRERIA MÙA 8</span>
        </div>
        <div className="header-cue micro">
          <span className="progress-track" aria-hidden="true">
            <span className="progress-fill" />
          </span>
          <span>TIỀN SK 01 → · ← TIỀN SK 02</span>
        </div>
      </div>

      <div className="echo-tracks-stack">
        {chapters.map((chapter, chapterIdx) => (
          <div
            className={`echo-track ${chapterIdx % 2 === 0 ? 'echo-track-ltr' : 'echo-track-rtl'}`}
            key={chapter.id}
            aria-label={`Sự kiện ${chapterIdx + 1}: ${chapter.title}`}
          >
            <div className="echo-chapter-container">
              <div className="echo-stop-card event-card">
                <div className="stop-badge micro">
                  <span className="letter">{String(chapterIdx + 1).padStart(2, '0')}</span>
                  <span className="date">{chapter.kindLabel || `SỰ KIỆN CHUNG · ${chapter.stops.length} ĐIỂM DỪNG`}</span>
                </div>
                <h2 className="stop-title">{chapter.title}</h2>
                <p className="stop-desc">{chapter.introduction}</p>
              </div>

              {chapter.stops.map((stop, stopIdx) => {
                const stopPhotos = memories.filter((photo) => photo.stopId === stop.id);
                const stopLabel = stop.stopKind || stopLabelMap[stopIdx] || `ĐIỂM DỪNG ${stopIdx + 1}`;

                return (
                  <div className="echo-stop-group" key={stop.id}>
                    <div className="echo-stop-card intro-card">
                      <div className="stop-badge micro">
                        <span className="letter">{String.fromCharCode(65 + stopIdx)}</span>
                        <span className="date">{stopLabel} · {stop.date}</span>
                      </div>
                      <h3 className="stop-title">{stop.title}</h3>
                      <a className="stop-link micro" href={stop.source} target="_blank" rel="noreferrer">
                        XEM NHẬT KÝ GỐC ↗
                      </a>
                    </div>

                    {stopPhotos.map((photo, pIdx) => {
                      const currentIndex = photoIndex++;
                      const isEven = (pIdx + 1) % 2 === 0;
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          className={`echo-stop-card photo-card ${isEven ? 'is-staggered' : ''}`}
                          onClick={() => onOpen(currentIndex)}
                          aria-label={`Mở ảnh ${currentIndex + 1}: ${photo.alt}`}
                        >
                          <div className="photo-wrapper">
                            <img
                              src={photo.src}
                              alt={photo.alt}
                              style={{ objectPosition: photo.focalPoint }}
                              loading="lazy"
                            />
                            <div className="photo-scrim" />
                          </div>
                          <div className="photo-meta micro">
                            <span>KÝ ỨC {String(currentIndex + 1).padStart(2, '0')}</span>
                            <span>PHÓNG TO ↗</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
