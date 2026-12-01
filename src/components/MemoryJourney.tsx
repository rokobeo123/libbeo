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
    <section ref={root} className="journey echo-journey" aria-label="Hành trình ký ức Libreria Mùa 8">
      <div className="journey-track-header">
        <div className="header-badge">
          <span className="dot" />
          <span>JOURNEY // THE HORIZONTAL FILMSTRIP</span>
        </div>
        <div className="header-cue">
          <span>CUỘN ĐỂ KHÁM PHÁ CÁC ĐIỂM DỪNG</span>
          <i>→</i>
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
                  {/* Stop Introduction Header Card */}
                  <div className="echo-stop-card intro-card">
                    <div className="stop-badge">
                      <span className="letter">{letter}</span>
                      <span className="date">{stop.date}</span>
                    </div>
                    <h3 className="stop-title">{stop.title}</h3>
                    <p className="stop-desc">{chapter.introduction}</p>
                    <a className="echo-link" href={stop.source} target="_blank" rel="noreferrer">
                      Xem bài viết nhật ký ↗
                    </a>
                  </div>

                  {/* Photo Cards */}
                  {stopPhotos.map((photo) => {
                    const currentIndex = photoIndex++;
                    return (
                      <figure className="echo-stop-card photo-card" key={photo.id}>
                        <button
                          className="card-media-button"
                          type="button"
                          onClick={() => onOpen(currentIndex)}
                          aria-label={`Phóng to ảnh: ${photo.alt}`}
                        >
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            style={{ objectPosition: photo.focalPoint }}
                            loading="lazy"
                          />
                          <div className="card-glass-glow" aria-hidden="true" />
                          <div className="card-zoom-badge">
                            <span>PHÓNG TO ⤢</span>
                          </div>
                        </button>
                        <figcaption className="card-caption">
                          <span className="caption-tag">KÝ ỨC {String(currentIndex + 1).padStart(2, '0')}</span>
                          <span className="caption-sub">{stop.title}</span>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ))}

        {/* Closing Breath Card */}
        <div className="echo-stop-card breath-card" aria-hidden="true">
          <div className="breath-icon">✳</div>
          <p>
            Và những điều ấm áp<br />
            <em>vẫn đang được viết tiếp…</em>
          </p>
          <span>TIẾP NỐI BẰNG LỜI TRI ÂN</span>
        </div>
      </div>
    </section>
  );
}
