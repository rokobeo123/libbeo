import { describe, expect, it } from 'vitest';
import { chapters, memories } from './memories';

describe('Libreria Mùa 8 memory archive', () => {
  it('contains the two published school-visit chapters in chronological order', () => {
    expect(chapters.map(({ title, date }) => [title, date])).toEqual([
      ['Tiểu học Trần Quốc Toản', '07–08.10'],
      ['Tiểu học Vĩnh Phúc', '16.10'],
    ]);
  });

  it('uses only local, sourced photos and provides no invented third chapter', () => {
    expect(chapters).toHaveLength(2);
    expect(memories.length).toBeGreaterThanOrEqual(2);
    expect(memories.every(({ src, source }) => src.startsWith('/images/') && source.startsWith('https://www.facebook.com/'))).toBe(true);
  });
});