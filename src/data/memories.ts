export interface MemoryStop {
  id: string;
  title: string;
  date: string;
  source: string;
}

export interface MemoryChapter {
  id: string;
  title: string;
  introduction: string;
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

export const chapters: MemoryChapter[] = [{
  id: 'det-sac-dan-may',
  title: 'Dệt Sắc Đan Mây',
  introduction: 'Hai điểm trường, chung một hành trình trao gửi những trang sách và niềm vui đọc cùng nhau.',
  stops: [
    { id: 'tran-quoc-toan', title: 'Tiểu học Trần Quốc Toản', date: '07–08.10', source: tranQuocToanSource },
    { id: 'vinh-phuc', title: 'Tiểu học Vĩnh Phúc', date: '16.10', source: vinhPhucSource },
  ],
}];

export const memories: MemoryPhoto[] = [
  { id: 'tran-01', stopId: 'tran-quoc-toan', src: '/images/tran-quoc-toan-01.jpg', alt: 'Học sinh cùng khám phá những trang sách tại Tiểu học Trần Quốc Toản', source: tranQuocToanSource, focalPoint: '50% 48%' },
  { id: 'tran-02', stopId: 'tran-quoc-toan', src: '/images/tran-quoc-toan-02.jpg', alt: 'Một khoảnh khắc từ hoạt động Libreria tại Tiểu học Trần Quốc Toản', source: tranQuocToanSource, focalPoint: '50% 50%' },
  { id: 'vinh-01', stopId: 'vinh-phuc', src: '/images/vinh-phuc-01.jpg', alt: 'Một khoảnh khắc từ hoạt động Libreria tại Tiểu học Vĩnh Phúc', source: vinhPhucSource, focalPoint: '50% 50%' },
  { id: 'vinh-02', stopId: 'vinh-phuc', src: '/images/vinh-phuc-02.jpg', alt: 'Kỷ niệm từ hoạt động tại Tiểu học Vĩnh Phúc', source: vinhPhucSource, focalPoint: '50% 50%' },
];

export const groupPhoto = {
  src: '/images/group.jpg',
  alt: 'Tập thể Libreria Project Mùa 8 trong hành trình Dệt Sắc Đan Mây',
};
