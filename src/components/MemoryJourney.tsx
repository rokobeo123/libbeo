import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters, memories } from '../data/memories';

gsap.registerPlugin(ScrollTrigger);

type Props = { onOpen: (index: number) => void };

export function MemoryJourney({ onOpen }: Props) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.memory-panel');
      const track = document.querySelector<HTMLElement>('.memory-track');
      if (track && panels.length) {
        gsap.to(track, {
          x: () => -(track.scrollWidth - window.innerWidth),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerHeight * 1.3)}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });
      }
      // The horizontal master timeline drives all layers, so photos stay locked to their frames.
    }, root);
    return () => context.revert();
  }, []);

  let photoIndex = 0;
  return (
    <section ref={root} className="journey" aria-label="Hành trình ký ức Libreria Mùa 8">
      <div className="journey-track-label"><span>NHỮNG TRANG ĐÃ ĐI QUA</span><span>CUỘN ĐỂ TIẾP TỤC <i>↓</i></span></div>
      <div className="memory-track">
        {chapters.map((chapter, chapterIndex) => {
          const chapterPhotos = memories.filter((memory) => memory.chapterId === chapter.id);
          return (
            <div className="chapter-run" key={chapter.id}>
              <article className="chapter-title memory-panel">
                <span className="chapter-number">CHƯƠNG 0{chapterIndex + 1} <i>·</i> {chapter.date}</span>
                <h2>{chapter.title}</h2>
                <p>{chapter.introduction}</p>
                <a className="source-link" href={chapter.source} target="_blank" rel="noreferrer">Từ trang nhật ký của Libreria ↗</a>
              </article>
              {chapterPhotos.map((photo) => {
                const index = photoIndex++;
                return (
                  <figure className={`memory-panel memory-frame frame-${index % 4}`} key={photo.id}>
                    <button className="photo-open" type="button" onClick={() => onOpen(index)} aria-label={`Phóng to ảnh: ${photo.alt}`}>
                      <img className="memory-photo" src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focalPoint }} loading="lazy" />
                      <span className="frame-grain" aria-hidden="true" />
                    </button>
                    <figcaption><span>{String(index + 1).padStart(2, '0')} / KÝ ỨC</span><span>{chapter.title}</span></figcaption>
                  </figure>
                );
              })}
            </div>
          );
        })}
        <div className="journey-breath" aria-hidden="true"><span>và những điều đẹp đẽ<br />vẫn còn đang tiếp diễn</span><i>✳</i></div>
      </div>
    </section>
  );
}
