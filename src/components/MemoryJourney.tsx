import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters, memories } from '../data/memories';

gsap.registerPlugin(ScrollTrigger);

type Props = { onOpen: (index: number) => void };

const chapterLetterMap = ['A', 'B', 'C', 'D'];

export function MemoryJourney({ onOpen }: Props) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const track = document.querySelector<HTMLElement>('.echo-track');
      if (track) {
        gsap.to(track, {
          x: () => -(track.scrollWidth - window.innerWidth),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerHeight * 1.4)}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });
      }
    }, root);
    return () => context.revert();
  }, []);

  let photoIndex = 0;

  return (
    <section id="journey" ref={root} className="journey echo-journey" aria-label="Hành trình ký ức Dệt Sắc Đan Mây">
      <div className="journey-track-header">
        <div className="header-badge">
          <span className="dot" />
          <span className="micro">KÝ ỨC MÙA 8 // DỆT SẮC ĐAN MÂY</span>
        </div>
        <div className="header-cue micro">
          <span className="progress-line" aria-hidden="true" />
          <span>CUỘN ĐỂ KHÁM PHÁ CÁC ĐIỂM DỪNG →</span>
        </div>
      </div>

      <div className="echo-track">
        {chapters.map((chapter) => (
          <div className="echo-chapter-container" key={chapter.id}>
            {chapter.stops.map((stop, stopIdx) => {
              const stopPhotos = memories.filter((photo) => photo.stopId === stop.id);
              const letter = chapterLetterMap[stopIdx] || String(stopIdx + 1);

              return (
                <div className="echo-stop-group" key={stop.id}>
                  <div className="echo-stop-card intro-card">
                    <div className="stop-badge micro">
                      <span className="letter">{letter}</span>
                      <span className="date">{stop.date}</span>
                    </div>
                    <h2 className="stop-title">{stop.title}</h2>
                    <p className="stop-desc">{chapter.introduction}</p>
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
