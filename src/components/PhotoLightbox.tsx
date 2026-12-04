import { useEffect } from 'react';
import type { MemoryPhoto } from '../data/memories';

type Props = { photo: MemoryPhoto | null; onClose: () => void; onStep: (direction: number) => void };

export function PhotoLightbox({ photo, onClose, onStep }: Props) {
  useEffect(() => {
    if (!photo) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onStep(1);
      if (event.key === 'ArrowLeft') onStep(-1);
    };
    document.addEventListener('keydown', keydown);
    document.body.classList.add('lightbox-open');
    return () => {
      document.removeEventListener('keydown', keydown);
      document.body.classList.remove('lightbox-open');
    };
  }, [photo, onClose, onStep]);

  if (!photo) return null;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Ảnh kỷ niệm" onClick={onClose}>
      <div className="lightbox-top"><span>LIBRERIA PROJECT <i>·</i> KÝ ỨC MÙA 8</span><button type="button" onClick={onClose} aria-label="Đóng ảnh">ĐÓNG <b>×</b></button></div>
      <button className="lightbox-step lightbox-prev" onClick={(event) => { event.stopPropagation(); onStep(-1); }} aria-label="Ảnh trước">←</button>
      <img src={photo.src} alt={photo.alt} onClick={(event) => event.stopPropagation()} />
      <button className="lightbox-step lightbox-next" onClick={(event) => { event.stopPropagation(); onStep(1); }} aria-label="Ảnh tiếp theo">→</button>
      <p>{photo.alt}</p>
    </div>
  );
}
