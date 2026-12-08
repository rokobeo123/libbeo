export interface MemoryStop {
  id: string;
  title: string;
  date: string;
  source: string;
  stopKind?: string;
}

export interface MemoryChapter {
  id: string;
  title: string;
  introduction: string;
  kindLabel?: string;
  stops: MemoryStop[];
}

export interface MemoryPhoto {
  id: string;
  stopId: string;
  src: string;
  alt: string;
  source: string;
  focalPoint: string;
}

const tranQuocToanSource = 'https://www.facebook.com/Libreriaproject/posts/pfbid0xoStoSV26cL5TBhy5qT8dVdfXPxGGkss7BXJJu3zV7p6b5oB4z8dGWHfsEs3A4Jsl';
const vinhPhucSource = 'https://www.facebook.com/Libreriaproject/posts/pfbid02bR9UpX4RAoLu6stSiUtbc69Rru5r4bDwkzWR3ES7iyveKnfqHhqf11VNUG5untUbl';
export const jingleBearSource = 'https://www.facebook.com/Libreriaproject/posts/pfbid029zNuDH9xhmFEci4PfSKjGcdhgKonXnBRcbd5193Tu9j61RtWVzLfdHMn5kutmEpHl';

export const chapters: MemoryChapter[] = [
  {
    id: 'det-sac-dan-may',
    title: 'Dệt Sắc Đan Mây',
    introduction: 'Tiền sự kiện I — chuỗi tour các trường tiểu học trao đổi sách kết hợp booth games kỹ năng, workshop thủ công và talkshow lan tỏa văn hóa đọc.',
    kindLabel: 'TIỀN SỰ KIỆN 01 · CHUỖI TOUR TIỂU HỌC',
    stops: [
      { id: 'tran-quoc-toan', title: 'Tiểu học Trần Quốc Toản', date: '07–08.10', source: tranQuocToanSource, stopKind: 'ĐIỂM TRƯỜNG 01' },
      { id: 'vinh-phuc', title: 'Tiểu học Vĩnh Phúc', date: '16.10', source: vinhPhucSource, stopKind: 'ĐIỂM TRƯỜNG 02' },
    ],
  },
  {
    id: 'jingle-bear',
    title: 'Jingle Bear',
    introduction: 'Tiền sự kiện II — workshop trải nghiệm sáng tạo, gây quỹ và thu gom sách quy mô lớn tại The Coffee Links cùng nhà Gấu.',
    kindLabel: 'TIỀN SỰ KIỆN 02 · WORKSHOP & GÂY QUỸ',
    stops: [
      { id: 'the-coffee-links', title: 'The Coffee Links', date: '05.12', source: jingleBearSource, stopKind: '50 VŨ PHẠM HÀM' },
    ],
  },
];

export const memories: MemoryPhoto[] = [
  { id: 'tran-01', stopId: 'tran-quoc-toan', src: '/images/tran-quoc-toan-01.jpg', alt: 'Học sinh cùng khám phá những trang sách tại Tiểu học Trần Quốc Toản', source: tranQuocToanSource, focalPoint: '50% 48%' },
  { id: 'tran-02', stopId: 'tran-quoc-toan', src: '/images/tran-quoc-toan-02.jpg', alt: 'Một khoảnh khắc từ hoạt động Libreria tại Tiểu học Trần Quốc Toản', source: tranQuocToanSource, focalPoint: '50% 50%' },
  { id: 'tran-03', stopId: 'tran-quoc-toan', src: '/images/tran-quoc-toan-03.jpg', alt: 'Những phần quà dán sticker Dệt Sắc Đan Mây được chuẩn bị trao tới các em học sinh', source: tranQuocToanSource, focalPoint: '50% 50%' },
  { id: 'vinh-01', stopId: 'vinh-phuc', src: '/images/vinh-phuc-01.jpg', alt: 'Một khoảnh khắc từ hoạt động Libreria tại Tiểu học Vĩnh Phúc', source: vinhPhucSource, focalPoint: '50% 50%' },
  { id: 'vinh-02', stopId: 'vinh-phuc', src: '/images/vinh-phuc-02.jpg', alt: 'Kỷ niệm từ hoạt động tại Tiểu học Vĩnh Phúc', source: vinhPhucSource, focalPoint: '50% 50%' },
  { id: 'jingle-01', stopId: 'the-coffee-links', src: '/images/jingle-bear-01.jpg', alt: 'Những chồng sách quyên góp cùng túi quà Giáng sinh tại Jingle Bear', source: jingleBearSource, focalPoint: '50% 50%' },
  { id: 'jingle-02', stopId: 'the-coffee-links', src: '/images/jingle-bear-02.jpg', alt: 'Thành viên nhà Gấu và khách tham dự quây quần bên bàn sách, khay quà thủ công và cây thông nhỏ', source: jingleBearSource, focalPoint: '50% 45%' },
  { id: 'jingle-03', stopId: 'the-coffee-links', src: '/images/jingle-bear-03.jpg', alt: 'Khách tham dự nhận giấy chứng nhận Jingle Bear cùng tình nguyện viên nhà Gấu', source: jingleBearSource, focalPoint: '50% 35%' },
  { id: 'jingle-04', stopId: 'the-coffee-links', src: '/images/jingle-bear-04.jpg', alt: 'Những phần quà nhỏ và cây thông mini được trao tận tay khách tham dự tại The Coffee Links', source: jingleBearSource, focalPoint: '50% 40%' },
  { id: 'jingle-05', stopId: 'the-coffee-links', src: '/images/jingle-bear-05.jpg', alt: 'Tình nguyện viên chụp ảnh Polaroid cho hai bạn tham dự ôm gấu bông trước cây thông Giáng sinh', source: jingleBearSource, focalPoint: '50% 42%' },
];

export const groupPhoto = {
  src: '/images/group.jpg',
  alt: 'Tập thể Libreria Project Mùa 8 trong hành trình Dệt Sắc Đan Mây',
};
