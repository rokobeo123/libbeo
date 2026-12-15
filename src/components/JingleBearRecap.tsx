import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { memories } from '../data/memories';

gsap.registerPlugin(ScrollTrigger);

type Props = {
  onOpenPhoto: (index: number) => void;
};

const jinglePhotos = memories
  .map((photo, index) => ({ photo, index }))
  .filter(({ photo }) => photo.stopId === 'the-coffee-links');

const jingleHighlights = [
  {
    id: 'books',
    photoPos: 0,
    label: 'HOẠT ĐỘNG 01 · THU GOM & TRAO SÁCH',
    title: 'Lan tỏa từng trang sách',
    body: 'Những chồng sách quyên góp được sắp xếp ngay tại The Coffee Links để tìm thấy người bạn đồng hành mới trước khi gửi về điểm trường vùng cao.',
  },
  {
    id: 'polaroid',
    photoPos: 4,
    label: 'HOẠT ĐỘNG 02 · CHỤP ẢNH POLAROID',
    title: 'Góc Giáng sinh bên nhà Gấu',
    body: 'Khoảnh khắc gặp gỡ và những tấm ảnh Polaroid lưu niệm bên cây thông Noel cùng chú gấu bông của Libreria Project.',
  },
  {
    id: 'gifts',
    photoPos: 2,
    label: 'HOẠT ĐỘNG 03 · QUÀ TẶNG & CERTIFICATE',
    title: 'Gửi trao quà & chứng nhận',
    body: 'Từng phần quà thủ công nhỏ xinh và giấy chứng nhận Jingle Bear được trao tận tay khách tham dự thay lời tri ân.',
  },
];

export function JingleBearRecap({ onOpenPhoto }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCard, setActiveCard] = useState(0);
  const [selectedPhotoPos, setSelectedPhotoPos] = useState(jinglePhotos.length - 1);
  const activeItem = jinglePhotos[selectedPhotoPos] || jinglePhotos[0];

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.showcase-jb .showcase-kicker, .showcase-jb .showcase-chapter-title, .showcase-jb .showcase-chapter-note', {
        y: 26,
        opacity: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 84%', once: true },
      });
      gsap.fromTo(
        '.showcase-jb .showcase-frame',
        { clipPath: 'inset(14% 0% 0% 0%)', opacity: 0.25 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'clipPath,opacity',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 84%', once: true },
        }
      );
      gsap.from('.showcase-jb .showcase-step', {
        y: 26,
        opacity: 0,
        stagger: 0.12,
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
        scrollTrigger: { trigger: '.showcase-jb .showcase-steps', start: 'top 82%', once: true },
      });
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

  const handleSelectHighlight = (idx: number, photoPos: number) => {
    setActiveCard(idx);
    if (jinglePhotos[photoPos]) {
      setSelectedPhotoPos(photoPos);
    }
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
            Jingle
            <br />
            <em>Bear.</em>
          </h2>
          <p className="showcase-chapter-note">
            Tại The Coffee Links (50 Vũ Phạm Hàm) ngày 05/12 vừa qua, không khí Giáng sinh đã trở nên rộn ràng cùng các thành viên nhà Gấu và đông đảo khách tham dự — từ những trang sách trao tay, những bức ảnh Polaroid lưu niệm đến từng phần quà nhỏ ấm áp.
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
          <div className="showcase-chapter-mark" aria-hidden="true">
            02<span> / 02</span>
          </div>
          <div className="showcase-frame">
            <button
              type="button"
              className="jb-frame-trigger"
              onClick={() => onOpenPhoto(activeItem.index)}
              aria-label={`Phóng to ảnh Jingle Bear: ${activeItem.photo.alt}`}
            >
              <img
                key={activeItem.photo.id}
                className="showcase-photo-fade"
                src={activeItem.photo.src}
                alt={activeItem.photo.alt}
                style={{ objectPosition: activeItem.photo.focalPoint }}
              />
              <div className="showcase-scrim" />
              <div className="showcase-caption micro">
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
                onClick={() => setSelectedPhotoPos(idx)}
                aria-label={`Xem ảnh ${idx + 1}: ${item.photo.alt}`}
              >
                <img src={item.photo.src} alt="" />
              </button>
            ))}
          </div>
          <p className="showcase-image-credit">Ảnh tư liệu Tiền sự kiện II do Libreria Project cung cấp</p>
        </div>
      </div>
    </section>
  );
}
