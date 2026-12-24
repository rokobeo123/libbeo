import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import type { MemoryPhoto } from '../data/memories';

type Props = {
  photo: MemoryPhoto | null;
  sourceEl?: HTMLElement | null;
  onClose: () => void;
  onStep: (direction: number) => void;
};

export function PhotoLightbox({ photo, sourceEl, onClose, onStep }: Props) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const isClosingRef = useRef(false);

  const handleAnimatedClose = useCallback(() => {
    if (isClosingRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const img = imgRef.current;
    const backdrop = backdropRef.current;

    if (reduced || !img || !backdrop) {
      onClose();
      return;
    }

    isClosingRef.current = true;
    const targetRect = sourceEl?.isConnected ? sourceEl.getBoundingClientRect() : null;
    const currentRect = img.getBoundingClientRect();

    if (targetRect && targetRect.width > 0 && targetRect.height > 0 && currentRect.width > 0) {
      const dx = targetRect.left + targetRect.width / 2 - (currentRect.left + currentRect.width / 2);
      const dy = targetRect.top + targetRect.height / 2 - (currentRect.top + currentRect.height / 2);
      const sx = targetRect.width / currentRect.width;
      const sy = targetRect.height / currentRect.height;

      gsap.to(backdrop, { autoAlpha: 0, duration: 0.32, ease: 'power2.inOut', overwrite: 'auto' });
      gsap.to(img, {
        x: dx,
        y: dy,
        scaleX: sx,
        scaleY: sy,
        autoAlpha: 0.35,
        duration: 0.34,
        ease: 'power3.inOut',
        overwrite: 'auto',
        onComplete: () => {
          isClosingRef.current = false;
          onClose();
        },
      });
    } else {
      gsap.to(backdrop, {
        autoAlpha: 0,
        duration: 0.24,
        ease: 'power2.in',
        overwrite: 'auto',
        onComplete: () => {
          isClosingRef.current = false;
          onClose();
        },
      });
    }
  }, [onClose, sourceEl]);

  useLayoutEffect(() => {
    if (!photo) return;
    isClosingRef.current = false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const img = imgRef.current;
    const backdrop = backdropRef.current;
    if (!img || !backdrop) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28, ease: 'power2.out' });

      const originRect = sourceEl?.isConnected ? sourceEl.getBoundingClientRect() : null;
      const destRect = img.getBoundingClientRect();

      if (originRect && originRect.width > 0 && originRect.height > 0 && destRect.width > 0) {
        const dx = originRect.left + originRect.width / 2 - (destRect.left + destRect.width / 2);
        const dy = originRect.top + originRect.height / 2 - (destRect.top + destRect.height / 2);
        const sx = originRect.width / destRect.width;
        const sy = originRect.height / destRect.height;

        gsap.fromTo(
          img,
          { x: dx, y: dy, scaleX: sx, scaleY: sy, autoAlpha: 0.65 },
          {
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            autoAlpha: 1,
            duration: 0.48,
            ease: 'expo.out',
            clearProps: 'transform,opacity,visibility',
          }
        );
      } else {
        gsap.fromTo(
          img,
          { scale: 0.92, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }
        );
      }
    }, backdropRef);

    return () => ctx.revert();
  }, [photo, sourceEl]);

  useEffect(() => {
    if (!photo) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleAnimatedClose();
      if (event.key === 'ArrowRight') onStep(1);
      if (event.key === 'ArrowLeft') onStep(-1);
    };
    document.addEventListener('keydown', keydown);
    document.body.classList.add('lightbox-open');
    return () => {
      document.removeEventListener('keydown', keydown);
      document.body.classList.remove('lightbox-open');
    };
  }, [photo, handleAnimatedClose, onStep]);

  if (!photo) return null;
  return (
    <div
      ref={backdropRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Ảnh kỷ niệm"
      onClick={handleAnimatedClose}
    >
      <div className="lightbox-top">
        <span>
          LIBRERIA PROJECT <i>·</i> Ss8 Memories
        </span>
        <button type="button" onClick={handleAnimatedClose} aria-label="Đóng ảnh">
          ĐÓNG <b>×</b>
        </button>
      </div>
      <button
        className="lightbox-step lightbox-prev"
        onClick={(event) => {
          event.stopPropagation();
          onStep(-1);
        }}
        aria-label="Ảnh trước"
      >
        ←
      </button>
      <img ref={imgRef} src={photo.src} alt={photo.alt} onClick={(event) => event.stopPropagation()} />
      <button
        className="lightbox-step lightbox-next"
        onClick={(event) => {
          event.stopPropagation();
          onStep(1);
        }}
        aria-label="Ảnh tiếp theo"
      >
        →
      </button>
      <p>{photo.alt}</p>
    </div>
  );
}
