import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters, groupPhoto, memories } from '../data/memories';

gsap.registerPlugin(ScrollTrigger);

type Props = { onOpen: (index: number) => void };

export function MemoryJourney({ onOpen }: Props) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const track = document.querySelector<HTMLElement>('.memory-track');
      if (track) gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current, start: 'top top',
          end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerHeight * 1.3)}`,
          pin: true, scrub: 0.7, invalidateOnRefresh: true,
        },
      });
    }, root);
    return () => context.revert();
  }, []);

  let photoIndex = 0;
  return (
    <section ref={root} className="journey" aria-label="Hành trình ký ức Libreria Mùa 8">
      <div className="journey-track-label"><span>NHỮNG TRANG ĐÃ ĐI QUA</span><span>CUỘN ĐỂ TIẾP TỤC <i>↓</i></span></div>
      <div className="memory-track">
        {chapters.map((chapter) => (
          <div className="chapter-run" key={chapter.id}>
            <article className="chapter-title memory-panel">
              <span className="chapter-number">HÀNH TRÌNH <i>·</i> LIBRERIA MÙA 8</span>
              <h2>{chapter.title}</h2><p>{chapter.introduction}</p>
            </article>
            {chapter.stops.map((stop) => {
              const stopPhotos = memories.filter((photo) => photo.stopId === stop.id);
              return <div className="memory-stop" key={stop.id}>
                <div className="stop-heading memory-panel">
                  <span className="chapter-number">{stop.date}</span><h3>{stop.title}</h3>
                  <a className="source-link" href={stop.source} target="_blank" rel="noreferrer">Từ trang nhật ký của Libreria ↗</a>
                </div>
                {stopPhotos.map((photo) => {
                  const index = photoIndex++;
                  return <figure className={`memory-panel memory-frame frame-${index % 4}`} key={photo.id}>
                    <button className="photo-open" type="button" onClick={() => onOpen(index)} aria-label={`Phóng to ảnh: ${photo.alt}`}>
                      <img className="memory-photo" src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focalPoint }} loading="lazy" />
                      <span className="frame-grain" aria-hidden="true" />
                    </button>
                    <figcaption><span>{String(index + 1).padStart(2, '0')} / KÝ ỨC</span><span>{stop.title}</span></figcaption>
                  </figure>;
                })}
              </div>;
            })}
            <figure className="group-frame memory-panel">
              <img src={groupPhoto.src} alt={groupPhoto.alt} loading="lazy" />
              <span className="group-frame-label">CÙNG NHAU, DỆT NÊN MỘT MÙA</span>
            </figure>
          </div>
        ))}
        <div className="journey-breath" aria-hidden="true"><span>và những điều đẹp đẽ<br />vẫn còn đang tiếp diễn</span><i>✳</i></div>
      </div>
    </section>
  );
}
