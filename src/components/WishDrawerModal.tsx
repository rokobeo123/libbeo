import { FormEvent, useEffect, useState } from 'react';
import { WISH_COLORS, type TreeWish } from '../data/wishes';

type Props = {
  open: boolean;
  wishes: TreeWish[];
  onClose: () => void;
  onAddWish: (wish: Omit<TreeWish, 'id' | 'createdAt'>) => Promise<void>;
};

export function WishDrawerModal({ open, wishes, onClose, onAddWish }: Props) {
  const [name, setName] = useState('');
  const [group, setGroup] = useState('Bạn đọc & Khách tham dự');
  const [message, setMessage] = useState('');
  const [color, setColor] = useState<string>(WISH_COLORS[0].hex);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim() || saving) return;
    setSaving(true);
    setStatus('');
    try {
      await onAddWish({
        name: name.trim(),
        group: group.trim() || 'Bạn đọc',
        message: message.trim(),
        color,
      });
      setName('');
      setMessage('');
      setStatus('Đã treo quả châu lời chúc của bạn lên cây thông Mùa 8!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="wish-modal" role="dialog" aria-modal="true" aria-label="Treo lời chúc lên cây thông Libreria">
      <div className="wish-modal-backdrop" onClick={onClose} />
      <div className="wish-modal-panel">
        <div className="wish-modal-head">
          <div>
            <div className="micro text-gold">CÂY THÔNG LỜI CHÚC · LIBRERIA MÙA 8</div>
            <h3>Treo lời chúc lên cây</h3>
          </div>
          <button type="button" className="wish-modal-close micro" onClick={onClose} aria-label="Đóng">
            ĐÓNG ×
          </button>
        </div>

        <form className="wish-form" onSubmit={handleSubmit}>
          <div className="wish-form-row">
            <label>
              <span className="micro">TÊN CỦA BẠN</span>
              <input
                type="text"
                maxLength={48}
                required
                placeholder="Ví dụ: Minh Anh"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              <span className="micro">VAI TRÒ / ĐIỂM TRƯỜNG</span>
              <input
                type="text"
                maxLength={40}
                placeholder="BTC / Khách Jingle Bear / TNV..."
                value={group}
                onChange={(e) => setGroup(e.target.value)}
              />
            </label>
          </div>

          <label>
            <span className="micro">LỜI CHÚC GIÁNG SINH</span>
            <textarea
              rows={3}
              maxLength={220}
              required
              placeholder="Gửi lời chúc tới nhà Gấu hoặc các em nhỏ vùng cao..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          <div className="wish-color-row">
            <span className="micro">MÀU QUẢ CHÂU</span>
            <div className="wish-color-swatches">
              {WISH_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`wish-swatch ${color === c.hex ? 'is-selected' : ''}`}
                  style={{ backgroundColor: c.hex }}
                  onClick={() => setColor(c.hex)}
                  aria-label={c.label}
                  aria-pressed={color === c.hex}
                />
              ))}
            </div>
          </div>

          <div className="wish-submit-row">
            <button type="submit" className="tree-action-btn is-primary micro" disabled={saving}>
              {saving ? 'ĐANG TREO...' : '✦ TREO LÊN CÂY'}
            </button>
            {status && <span className="wish-status">{status}</span>}
          </div>
        </form>

        <div className="wish-list-wrap">
          <div className="micro wish-list-title">LỜI CHÚC ĐANG TREO TRÊN CÂY ({wishes.length})</div>
          <div className="wish-list">
            {wishes.map((item) => (
              <article className="wish-list-item" key={item.id}>
                <span className="wish-dot" style={{ backgroundColor: item.color }} aria-hidden="true" />
                <div>
                  <div className="micro wish-author">
                    {item.name} · {item.group}
                  </div>
                  <p>{item.message}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
