export interface TreeWish {
  id: string;
  name: string;
  group: string;
  message: string;
  color: string;
  createdAt: string;
}

export const WISH_COLORS = [
  { id: 'crimson', label: 'Đỏ Giáng sinh', hex: '#d93829' },
  { id: 'gold', label: 'Vàng ấm', hex: '#e8b86d' },
  { id: 'emerald', label: 'Xanh thông', hex: '#22c55e' },
  { id: 'sky', label: 'Xanh tuyết', hex: '#38bdf8' },
  { id: 'rose', label: 'Hồng phấn', hex: '#ec4899' },
  { id: 'ivory', label: 'Trắng ngọc', hex: '#f4efe6' },
] as const;

export const SEEDED_WISHES: TreeWish[] = [
  {
    id: 'seed-1',
    name: 'Trịnh Phương Anh',
    group: 'Trưởng BTC Mùa 8',
    message: 'Chúc đại gia đình Libreria một mùa Giáng sinh thật ấm áp và cùng nhau đưa thật nhiều cuốn sách tới các em nhỏ vùng cao.',
    color: '#d93829',
    createdAt: '2026-12-05',
  },
  {
    id: 'seed-2',
    name: 'Nhà Gấu Truyền Thông',
    group: 'Ban Truyền Thông',
    message: 'Cảm ơn mọi người đã ghé The Coffee Links trong ngày hội Jingle Bear và để lại những tấm ảnh Polaroid thật rực rỡ!',
    color: '#e8b86d',
    createdAt: '2026-12-05',
  },
  {
    id: 'seed-3',
    name: 'Bạn nhỏ Trần Quốc Toản',
    group: 'Điểm trường 01',
    message: 'Chúc các anh chị Libreria Giáng sinh vui vẻ! Cảm ơn anh chị đã mang thật nhiều sách hay và hoa kẹo mút tới trường ạ.',
    color: '#38bdf8',
    createdAt: '2026-10-10',
  },
  {
    id: 'seed-4',
    name: 'Bạn nhỏ Vĩnh Phúc',
    group: 'Điểm trường 02',
    message: 'Em rất thích chú capybara và những cuốn truyện tranh đổi được hôm hội sách. Mong sớm gặp lại nhà Gấu!',
    color: '#22c55e',
    createdAt: '2026-10-16',
  },
  {
    id: 'seed-5',
    name: 'Khách tham dự Jingle Bear',
    group: 'The Coffee Links',
    message: 'Mong những cuốn sách được trao đi sẽ tìm thấy thật nhiều người bạn mới trong mùa đông năm nay.',
    color: '#ec4899',
    createdAt: '2026-12-05',
  },
];

const LOCAL_STORAGE_KEY = 'libreria_ss8_tree_wishes_v1';
const SHEETS_API_URL = (import.meta.env.VITE_WISHES_API_URL as string | undefined)?.trim() || '';

export function loadLocalWishes(): TreeWish[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalWish(wish: TreeWish): void {
  try {
    const current = loadLocalWishes();
    const next = [wish, ...current.filter((w) => w.id !== wish.id)].slice(0, 40);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
}

export function mergeWishes(...lists: TreeWish[][]): TreeWish[] {
  const seen = new Set<string>();
  const merged: TreeWish[] = [];
  for (const list of lists) {
    for (const item of list) {
      if (!item || !item.message || seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export async function fetchRemoteWishes(): Promise<TreeWish[]> {
  if (!SHEETS_API_URL) return [];
  try {
    const res = await fetch(SHEETS_API_URL);
    if (!res.ok) return [];
    const data = await res.json();
    const rows = Array.isArray(data?.wishes) ? data.wishes : Array.isArray(data) ? data : [];
    return rows.filter((r: TreeWish) => r && r.name && r.message);
  } catch {
    return [];
  }
}

export async function submitWish(wish: Omit<TreeWish, 'id' | 'createdAt'>): Promise<TreeWish> {
  const newWish: TreeWish = {
    ...wish,
    id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  saveLocalWish(newWish);

  if (SHEETS_API_URL) {
    try {
      await fetch(SHEETS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(newWish),
      });
    } catch {
      // Keep local optimistic save even if offline
    }
  }
  return newWish;
}
