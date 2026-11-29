export interface MemoryChapter {
  id: string;
  title: string;
  date: string;
  introduction: string;
  source: string;
}

export interface MemoryPhoto {
  id: string;
  chapterId: string;
  src: string;
  alt: string;
  source: string;
  focalPoint: string;
}

export const chapters: MemoryChapter[] = [
  {
    id: 'tran-quoc-toan',
    title: 'Tiểu học Trần Quốc Toản',
    date: '07–08.10',
    introduction: 'Những trang sách được trao đi, những hạt mầm tri thức tìm thấy nơi để nảy nở.',
    source: 'https://www.facebook.com/Libreriaproject/posts/pfbid0xoStoSV26cL5TBhy5qT8dVdfXPxGGkss7BXJJu3zV7p6b5oB4z8dGWHfsEs3A4Jsl',
  },
  {
    id: 'vinh-phuc',
    title: 'Tiểu học Vĩnh Phúc',
    date: '16.10',
    introduction: 'Một buổi chiều khép lại hành trình tiền sự kiện, mở ra thêm nhiều sắc màu tuổi thơ.',
    source: 'https://www.facebook.com/Libreriaproject/posts/pfbid02bR9UpX4RAoLu6stSiUtbc69Rru5r4bDwkzWR3ES7iyveKnfqHhqf11VNUG5untUbl',
  },
];

export const memories: MemoryPhoto[] = [
  { id: 'tran-01', chapterId: 'tran-quoc-toan', src: '/images/tran-quoc-toan-01.jpg', alt: 'Học sinh cùng khám phá những trang sách tại Tiểu học Trần Quốc Toản', source: chapters[0].source, focalPoint: '50% 48%' },
  { id: 'tran-02', chapterId: 'tran-quoc-toan', src: '/images/tran-quoc-toan-02.jpg', alt: 'Một khoảnh khắc từ hoạt động Libreria tại Tiểu học Trần Quốc Toản', source: chapters[0].source, focalPoint: '50% 50%' },
  { id: 'vinh-01', chapterId: 'vinh-phuc', src: '/images/vinh-phuc-01.jpg', alt: 'Một khoảnh khắc từ hoạt động Libreria tại Tiểu học Vĩnh Phúc', source: chapters[1].source, focalPoint: '50% 50%' },
  { id: 'vinh-02', chapterId: 'vinh-phuc', src: '/images/vinh-phuc-02.jpg', alt: 'Kỷ niệm từ hoạt động tại Tiểu học Vĩnh Phúc', source: chapters[1].source, focalPoint: '50% 50%' },
];
