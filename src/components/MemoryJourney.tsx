import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters, memories, type MemoryChapter } from '../data/memories';

gsap.registerPlugin(ScrollTrigger);

type Props = { onOpen: (index: number, sourceEl?: HTMLElement | null) => void };

const stopLabelMap = ['ĐIỂM TRƯỜNG 01', 'ĐIỂM TRƯỜNG 02', 'ĐIỂM TRƯỜNG 03', 'ĐIỂM TRƯỜNG 04'];

type TrackSectionProps = {
  chapter: MemoryChapter;
  chapterIdx: number;
  startPhotoIndex: number;
  onOpen: (index: number, sourceEl?: HTMLElement | null) => void;
};

function JourneyChapterTrack({ chapter, chapterIdx, startPhotoIndex, onOpen }: TrackSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isLeftToRight = chapterIdx % 2 === 0;

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      const track = sectionRef.current?.querySelector<HTMLElement>('.echo-track');
      const progressFill = sectionRef.current?.querySelector<HTMLElement>('.progress-fill');
      if (!track) return;

      const getMaxOffset = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const cards = gsap.utils.toArray<HTMLElement>('.echo-stop-card', sectionRef.current);
      const skewTo = cards.length > 0 ? gsap.quickTo(cards, 'skewX', { duration: 0.4, ease: 'power3.out' }) : null;

      gsap.fromTo(
        track,
        { x: () => (isLeftToRight ? -getMaxOffset() : 0) },
        {
          x: () => (isLeftToRight ? 0 : -getMaxOffset()),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: () => `+=${Math.max(getMaxOffset(), window.innerHeight * 1.25)}`,
            pin: true,
            scrub: 0.25,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressFill) {
                progressFill.style.transform = `scaleX(${self.progress})`;
              }
              if (skewTo) {
                const skew = gsap.utils.clamp(-3.5, 3.5, self.getVelocity() / 360);
                skewTo(skew);
              }
            },
            onScrubComplete: () => {
              if (skewTo) skewTo(0);
            },
          },
        }
      );

      ScrollTrigger.refresh();
    }, sectionRef);
    return () => context.revert();
  }, [isLeftToRight]);

  const stopsToRender = isLeftToRight ? [...chapter.stops].reverse() : chapter.stops;

  const eventCard = (
    <div className="echo-stop-card event-card" key="event-card">
      <div className="stop-badge micro">
        <span className="letter">{String(chapterIdx + 1).padStart(2, '0')}</span>
        <span className="date">{chapter.kindLabel || `TIỀN SỰ KIỆN ${chapterIdx + 1}`}</span>
      </div>
      <h2 className="stop-title">{chapter.title}</h2>
      <p className="stop-desc">{chapter.introduction}</p>
    </div>
  );

  return (
    <section
      id={chapterIdx === 0 ? 'journey' : `journey-${chapterIdx + 1}`}
      ref={sectionRef}
      className={`journey echo-journey ${chapterIdx > 0 ? 'echo-journey-alt' : ''}`}
      aria-label={`Tiền sự kiện ${chapterIdx + 1}: ${chapter.title}`}
    >
      <div className="journey-track-header">
        <div className="header-badge">
          <span className="dot" />
          <span className="micro">
            TIỀN SỰ KIỆN {String(chapterIdx + 1).padStart(2, '0')} // {chapter.title.toUpperCase()}
          </span>
        </div>
      </div>

      <div className={`echo-track ${isLeftToRight ? 'echo-track-ltr' : 'echo-track-rtl'}`}>
        <div className="echo-chapter-container">
          {!isLeftToRight && eventCard}

          {stopsToRender.map((stop) => {
            const origStopIdx = chapter.stops.findIndex((s) => s.id === stop.id);
            const stopPhotos = memories
              .map((photo, globalIdx) => ({ photo, globalIdx }))
              .filter(({ photo }) => photo.stopId === stop.id);
            const orderedPhotos = isLeftToRight ? [...stopPhotos].reverse() : stopPhotos;
            const stopLabel = stop.stopKind || stopLabelMap[origStopIdx] || `ĐIỂM DỪNG ${origStopIdx + 1}`;

            const introCard = (
              <div className="echo-stop-card intro-card" key={`intro-${stop.id}`}>
                <div className="stop-badge micro">
                  <span className="letter">{String.fromCharCode(65 + origStopIdx)}</span>
                  <span className="date">
                    {stopLabel} · {stop.date}
                  </span>
                </div>
                <h3 className="stop-title">{stop.title}</h3>
                <a className="stop-link micro" href={stop.source} target="_blank" rel="noreferrer">
                  Link Facebook ↗
                </a>
              </div>
            );

            const photoCards = orderedPhotos.map(({ photo, globalIdx }, pIdx) => {
              const fallbackIdx = startPhotoIndex + pIdx;
              const currentIndex = globalIdx >= 0 ? globalIdx : fallbackIdx;
              const isEven = (pIdx + 1) % 2 === 0;
              return (
                <button
                  key={photo.id}
                  type="button"
                  className={`echo-stop-card photo-card ${isEven ? 'is-staggered' : ''}`}
                  onClick={(e) => {
                    const img = e.currentTarget.querySelector('img');
                    onOpen(currentIndex, img);
                  }}
                  aria-label={`Mở ảnh ${currentIndex + 1}: ${photo.alt}`}
                >
                  <div className="photo-wrapper">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      style={{ objectPosition: photo.focalPoint }}
                      decoding="async"
                    />
                    <span className="photo-sheen" aria-hidden="true" />
                    <div className="photo-scrim" />
                  </div>
                  <div className="photo-meta micro">
                    <span>PHÓNG TO ↗</span>
                  </div>
                </button>
              );
            });

            return (
              <div className="echo-stop-group" key={stop.id}>
                {isLeftToRight ? (
                  <>
                    {photoCards}
                    {introCard}
                  </>
                ) : (
                  <>
                    {introCard}
                    {photoCards}
                  </>
                )}
              </div>
            );
          })}

          {isLeftToRight && eventCard}
        </div>
      </div>
    </section>
  );
}

export function MemoryJourney({ onOpen }: Props) {
  let runningPhotoIndex = 0;

  return (
    <>
      {chapters.map((chapter, chapterIdx) => {
        const startIdx = runningPhotoIndex;
        const chapterPhotoCount = chapter.stops.reduce(
          (sum, stop) => sum + memories.filter((m) => m.stopId === stop.id).length,
          0
        );
        runningPhotoIndex += chapterPhotoCount;

        return (
          <JourneyChapterTrack
            key={chapter.id}
            chapter={chapter}
            chapterIdx={chapterIdx}
            startPhotoIndex={startIdx}
            onOpen={onOpen}
          />
        );
      })}
    </>
  );
}
