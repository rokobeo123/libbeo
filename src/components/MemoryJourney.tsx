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
      const track = document.querySelector<HTMLElement>('.echo-track');
      const progressFill = document.querySelector<HTMLElement>('.progress-fill');
      if (track) {
        const scrollTween = gsap.to(track, {
          x: () => -(track.scrollWidth - window.innerWidth),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerHeight * 1.4)}`,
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

        // Subtle Ken Burns scale on each photo card as it glides through the filmstrip
        gsap.utils.toArray<HTMLElement>('.photo-card .photo-wrapper img').forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.09 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: img,
                containerAnimation: scrollTween,
                start: 'left right',
                end: 'center center',
                scrub: true,
              },
            }
          );
        });
      }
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
          <span>CUỘN ĐỂ XEM TIẾP →</span>
        </div>
      </div>

      <div className="echo-track">
        {chapters.map((chapter, chapterIdx) => (
          <div className="echo-chapter-container" key={chapter.id}>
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
        ))}
      </div>
    </section>
  );
}
