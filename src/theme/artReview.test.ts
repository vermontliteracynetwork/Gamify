import { describe, expect, it } from 'vitest';
import { artWhy, judge, pixelStats } from './artReview';

const px = (fill: (i: number) => [number, number, number, number], n = 100) => { const a = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) a.set(fill(i), i * 4); return a; };
const full = { w: 1280, h: 720 };

describe('theme art check (queue 330)', () => {
  it('flags a background that leaves white space', () => {
    const s = pixelStats(px((i) => (i < 50 ? [255, 255, 255, 255] : [20, 90, 200, 255])));
    expect(s.blank).toBeCloseTo(0.5);
    expect(judge('Background', true, s, full, full)?.why).toBe('blank');
  });
  it('lets a see-through power-up keep its clear background', () => {
    const s = pixelStats(px((i) => (i < 60 ? [0, 0, 0, 0] : i % 2 ? [10, 10, 10, 255] : [250, 200, 40, 255])));
    expect(judge('Star', false, s, { w: 128, h: 128 }, { w: 128, h: 128 })).toBeNull();
  });
  it('flags a washed-out picture with almost no light and dark', () => {
    const s = pixelStats(px(() => [200, 200, 205, 255]));
    expect(judge('Board', true, s, full, full)?.why).toBe('flat');
  });
  it('flags a picture drawn far too small for its place', () => {
    const s = pixelStats(px((i) => (i % 2 ? [0, 0, 0, 255] : [255, 80, 80, 255])));
    expect(judge('Background', true, s, { w: 300, h: 160 }, full)?.why).toBe('small');
  });
  it('passes a full, clear, big picture and writes plain reasons', () => {
    const s = pixelStats(px((i) => (i % 2 ? [30, 30, 90, 255] : [250, 210, 60, 255])));
    expect(judge('Background', true, s, full, full)).toBeNull();
    expect(artWhy([{ piece: 'Background', why: 'blank' }, { piece: 'Board', why: 'flat' }])).toMatch(/white space: Background.*Washed out.*Board/);
  });
});
