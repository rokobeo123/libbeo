import { describe, expect, it } from 'vitest';
import { chapters, groupPhoto, memories } from './memories';

describe('Libreria Mùa 8 memory archive', () => {
  it('presents Dệt Sắc Đan Mây and Jingle Bear as two event chapters', () => {
    expect(chapters).toHaveLength(2);
    expect(chapters.map((c) => c.title)).toEqual(['Dệt Sắc Đan Mây', 'Jingle Bear']);
    expect(chapters[0].stops.map(({ title }) => title)).toEqual([
      'Tiểu học Trần Quốc Toản',
      'Tiểu học Vĩnh Phúc',
    ]);
    expect(chapters[1].stops.map(({ title }) => title)).toEqual(['The Coffee Links']);
  });

  it('keeps fifteen distinct sourced event photos (5 per stop) and a separate local group photo', () => {
    expect(memories).toHaveLength(15);
    expect(new Set(memories.map(({ src }) => src)).size).toBe(15);
    expect(new Set(memories.map(({ stopId }) => stopId))).toEqual(
      new Set(['tran-quoc-toan', 'vinh-phuc', 'the-coffee-links'])
    );
    expect(
      memories.every(({ src, source }) => src.startsWith('/images/') && source.startsWith('https://www.facebook.com/'))
    ).toBe(true);
    expect(groupPhoto.src).toBe('/images/group.jpg');
  });
});
