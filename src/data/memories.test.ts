import { describe, expect, it } from 'vitest';
import { chapters, groupPhoto, memories } from './memories';

describe('Libreria Mùa 8 memory archive', () => {
  it('presents the two school visits as one Dệt Sắc Đan Mây chapter', () => {
    expect(chapters).toHaveLength(1);
    expect(chapters[0].title).toBe('Dệt Sắc Đan Mây');
    expect(chapters[0].stops.map(({ title }) => title)).toEqual([
      'Tiểu học Trần Quốc Toản',
      'Tiểu học Vĩnh Phúc',
    ]);
  });

  it('keeps four distinct sourced school photos and a separate local group photo', () => {
    expect(memories).toHaveLength(4);
    expect(new Set(memories.map(({ src }) => src)).size).toBe(4);
    expect(new Set(memories.map(({ stopId }) => stopId))).toEqual(new Set(['tran-quoc-toan', 'vinh-phuc']));
    expect(memories.every(({ src, source }) => src.startsWith('/images/') && source.startsWith('https://www.facebook.com/'))).toBe(true);
    expect(groupPhoto.src).toBe('/images/group.jpg');
  });

  it('keeps the memory journey as one shared-event chapter with two stops', () => {
    expect(chapters).toHaveLength(1);
    expect(chapters[0].stops).toHaveLength(2);
  });
});
