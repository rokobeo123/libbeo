import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { jingleBearSource, memories } from '../data/memories';

gsap.registerPlugin(ScrollTrigger);

type Props = {
  onOpenPhoto: (index: number) => void;
};

const jinglePhotos = memories
  .map((photo, index) => ({ photo, index }))
  .filter(({ photo }) => photo.stopId === 'the-coffee-links');

const highlights = [
  {
    code: '01',
    title: 'Trao đổi & lan tỏa sách',
    body: 'Những chồng sách được quyên góp, sắp xếp ngay trên bàn gỗ tại The Coffee Links để tìm thấy người bạn đồng hành mới.',
  },
  {
    code: '02',
    title: 'Ảnh Polaroid lưu niệm',
    body: 'Khoảnh khắc gặp gỡ đầu tiên và những tấm ảnh Polaroid bên cây thông Noel cùng chú gấu bông nhà Gấu.',
  },
  {
    code: '03',
    title: 'Quà tặng & Certificate',
    body: 'Từng phần quà thủ công nhỏ xinh và giấy chứng nhận Jingle Bear được trao tận tay thay lời cảm ơn.',
  },
];

export function JingleBearRecap({ onOpenPhoto }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedIdx, setSelectedIdx] = useState(jinglePhotos.length - 1);
  const activeItem = jinglePhotos[selectedIdx] || jinglePhotos[0];

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.from('.jb-reveal', {
        y: 32,
        opacity: 0,
        stagger: 0.1,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
        },
      });
    }, sectionRef);
    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} id="jingle-bear" className="jb-recap section-pad" aria-label="Recap Sự kiện 02 Jingle Bear">
      <div className="shell">
        <div className="jb-head jb-reveal">
          <div>
            <div className="eyebrow micro">TIỀN SỰ KIỆN 02 · RECAP WORKSHOP &amp; GÂY QUỸ</div>
            <h2 className="jb-title">
              Jingle <em>Bear.</em>
            </h2>
          </div>
          <div className="jb-chapter-mark" aria-hidden="true">
            02<span> / 02</span>
          </div>
        </div>

        <div className="jb-grid">
          <div className="jb-media-col jb-reveal">
            <div className="jb-polaroid-frame">
              <button
                type="button"
                className="jb-main-photo-btn"
                onClick={() => onOpenPhoto(activeItem.index)}
                aria-label={`Phóng to ảnh Jingle Bear: ${activeItem.photo.alt}`}
              >
                <img
                  key={activeItem.photo.id}
                  className="jb-main-photo"
                  src={activeItem.photo.src}
                  alt={activeItem.photo.alt}
                  style={{ objectPosition: activeItem.photo.focalPoint }}
                />
                <span className="jb-zoom-pill micro">MỞ ẢNH LỚN ↗</span>
              </button>

              <div className="jb-polaroid-meta">
                <span className="micro text-gold">THE COFFEE LINKS · 05.12</span>
                <p>{activeItem.photo.alt}</p>
              </div>
            </div>

            <div className="jb-thumb-strip" role="tablist" aria-label="Chọn khoảnh khắc Jingle Bear">
              {jinglePhotos.map((item, idx) => (
                <button
                  key={item.photo.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedIdx === idx}
                  className={`jb-thumb ${selectedIdx === idx ? 'is-active' : ''}`}
                  onClick={() => setSelectedIdx(idx)}
                  aria-label={`Xem ảnh ${idx + 1}: ${item.photo.alt}`}
                >
                  <img src={item.photo.src} alt="" />
                </button>
              ))}
            </div>
          </div>

          <div className="jb-story-col jb-reveal">
            <dl className="jb-facts">
              <div>
                <dt className="micro">THỜI GIAN</dt>
                <dd>05.12.2026</dd>
              </div>
              <div>
                <dt className="micro">ĐỊA ĐIỂM</dt>
                <dd>The Coffee Links · 50 Vũ Phạm Hàm</dd>
              </div>
              <div>
                <dt className="micro">TƯ LIỆU</dt>
                <dd>16 khoảnh khắc (5 ảnh chọn lọc)</dd>
              </div>
            </dl>

            <div className="jb-narrative">
              <p>
                Giữa những ngày se lạnh cuối năm, Libreria Project đã cùng mọi người viết nên chiến dịch{' '}
                <strong>“Jingle Bear”</strong> — nơi những trang sách trở thành nhịp cầu kết nối, tri thức được lan tỏa
                đi muôn phương và những khoảnh khắc đẹp được lưu giữ trọn vẹn.
              </p>
              <p>
                Tại <strong>The Coffee Links</strong> ngày <strong>05/12</strong> vừa qua, không khí Giáng Sinh trở nên
                rộn ràng với sự góp mặt của các thành viên nhà Gấu và đông đảo khách tham dự: từ những tấm ảnh Polaroid
                xinh đẹp đến niềm vui sẻ chia qua từng phần quà và cuốn sách trao tay.
              </p>
              <blockquote className="jb-quote">
                “Mong rằng những cuốn sách được trao đi sẽ tìm thấy những người bạn mới, và những tình cảm được gửi gắm
                sẽ tiếp tục được vun đắp trong những tấm ảnh đầy ắp kỷ niệm.”
              </blockquote>
            </div>

            <div className="jb-highlights">
              {highlights.map((item) => (
                <article className="jb-highlight-card" key={item.code}>
                  <span className="micro text-gold">{item.code}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>

            <div className="jb-footer-row">
              <div className="jb-contacts">
                <span className="micro">BAN TỔ CHỨC · LIBRERIA PROJECT MÙA 8</span>
                <p>
                  Trưởng BTC: Trịnh Phương Anh (0944 326 464) · Phó BTC: Nguyễn Mai Anh (0902 215 110) · Nguyễn Hà Vy (0388 533 623)
                  <br />
                  Truyền thông Jingle Bear: Đoàn Nguyễn Đức Khôi (0397 781 944) · Phan Hà An (0852 240 210) ·{' '}
                  <a href="mailto:libreriaproject.hr@gmail.com">libreriaproject.hr@gmail.com</a>
                </p>
              </div>
              <a className="jb-fb-link micro" href={jingleBearSource} target="_blank" rel="noreferrer">
                XEM TRỌN 16 ẢNH TRÊN FACEBOOK ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
