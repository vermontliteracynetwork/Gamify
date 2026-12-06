import { describe, expect, it } from 'vitest';
import { canDeal, layout, PATTERNS, placePowers, POWERS, startNook, startSpot, spaceKinds, tornadoSpots, TRAIL_SPACES, type DealCtx, type PatternId } from './board';

const seeded = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

describe('Board Game board', () => {
  it('lays every square next to the one before it', () => {
    for (const n of Object.values(TRAIL_SPACES)) for (const [w, h] of [[1000, 600], [600, 900], [1400, 700]]) {
      const L = layout(n, w, h);
      expect(L.cells).toHaveLength(n);
      for (let i = 1; i < n; i++) expect(Math.abs(L.cells[i].x - L.cells[i - 1].x) + Math.abs(L.cells[i].y - L.cells[i - 1].y)).toBe(1);
      expect(L.cols * L.size).toBeLessThanOrEqual(w + 0.01);
      expect(L.rows * L.size).toBeLessThanOrEqual(h + 0.01);
    }
  });
  it('every curvy pattern is one unbroken path that never crosses itself and fits the box', () => {
    for (const pat of Object.keys(PATTERNS) as PatternId[]) for (const n of Object.values(TRAIL_SPACES)) for (const [w, h] of [[1000, 600], [600, 900], [1400, 700], [1200, 500]]) {
      const L = layout(n, w, h, pat);
      expect(L.cells).toHaveLength(n);
      const seen = new Set(L.cells.map((c) => `${c.x},${c.y}`));
      expect(seen.size, `${pat} ${n} ${w}x${h}`).toBe(n);
      for (let i = 1; i < n; i++) expect(Math.abs(L.cells[i].x - L.cells[i - 1].x) + Math.abs(L.cells[i].y - L.cells[i - 1].y)).toBe(1);
      for (const c of L.cells) { expect(c.x).toBeGreaterThanOrEqual(0); expect(c.x).toBeLessThan(L.cols); expect(c.y).toBeGreaterThanOrEqual(0); expect(c.y).toBeLessThan(L.rows); }
      expect(L.cols * L.size).toBeLessThanOrEqual(w + 0.01);
      expect(L.rows * L.size).toBeLessThanOrEqual(h + 0.01);
      // The finish is the bottom right square (owner, 2026-12-05).
      if (pat !== 'snake') expect(L.cells[n - 1], `${pat} ${n} ${w}x${h}`).toMatchObject({ x: L.cols - 1, y: L.rows - 1 });
    }
  });
  it('Short and Medium follow her drawn shapes: start on the left, finish bottom right, never touching', () => {
    for (const [shape, n] of [['short-loop', TRAIL_SPACES.short], ['medium-zig', TRAIL_SPACES.medium]] as const) for (const [w, h] of [[1000, 600], [600, 900], [1400, 700], [1200, 500], [900, 640]]) {
      const L = layout(n, w, h, shape);
      expect(L.cells, `${shape} ${w}x${h}`).toHaveLength(n);
      expect(L.cells[0].x, `${shape} ${w}x${h} start`).toBeLessThan(L.cols / 3);
      if (shape === 'short-loop') expect(L.rows).toBeLessThanOrEqual(5);
      expect(L.cells[n - 1], `${shape} ${w}x${h} finish`).toMatchObject({ x: L.cols - 1, y: L.rows - 1 });
      for (let i = 1; i < n; i++) expect(Math.abs(L.cells[i].x - L.cells[i - 1].x) + Math.abs(L.cells[i].y - L.cells[i - 1].y)).toBe(1);
    }
  });

  it('has no lose-a-turn or roll-again squares (owner, 2026-12-05)', () => {
    expect(spaceKinds(40, seeded(3)).every((v) => v === 'regular')).toBe(true);
  });
  it('hides power-ups only on regular squares, never side by side', () => {
    for (let seed = 1; seed < 20; seed++) {
      const k = spaceKinds(52, seeded(seed));
      const p = placePowers(k, seeded(seed + 9));
      expect(p.size).toBeGreaterThan(2);
      // About one square in three (queue 293).
      expect(p.size).toBeGreaterThanOrEqual(Math.max(5, Math.round(k.length / 3)) - 1);
      for (const i of p) { expect(k[i]).toBe('regular'); expect(p.has(i + 1)).toBe(false); }
    }
  });
  it('deals each power-up only when it fits (owner\'s chart, 2026-12-05)', () => {
    const ok: DealCtx = { solo: false, shielded: false, lightning: 25, good: 3, wheel: 4, chest: 3 };
    for (const p of POWERS) expect(canDeal(p, ok), p).toBe(true);
    // Bag O' Gems never in Solo, not even against the computer.
    expect(canDeal('gems', { ...ok, solo: true })).toBe(false);
    // Lightning never at a shielded player, nor when it would take too much.
    expect(canDeal('lightning', { ...ok, shielded: true })).toBe(false);
    expect(canDeal('lightning', { ...ok, lightning: null })).toBe(false);
    // One Shield is kept all game: no second one.
    expect(canDeal('shield', { ...ok, shielded: true })).toBe(false);
    expect(canDeal('potion', { ...ok, good: 0 })).toBe(false);
    expect(canDeal('spinner', { ...ok, wheel: 0 })).toBe(false);
    expect(canDeal('chest', { ...ok, chest: 0 })).toBe(false);
  });
  it('tornado spreads players evenly and never back home', () => {
    for (let s = 1; s < 30; s++) {
      const pos = [5, 5, 12, 20];
      const out = tornadoSpots(pos, [true, true, true, false], 40, seeded(s));
      expect(out[3]).toBe(20);
      [0, 1, 2].forEach((i) => expect(out[i]).not.toBe(pos[i]));
      expect(new Set(out.slice(0, 3)).size).toBe(3);
    }
  });
});

describe('startNook', () => {
  it('finds an empty side of Start inside the board, never a path square', () => {
    for (const [w, h] of [[1440, 900], [820, 1180], [1180, 820], [1190, 540]] as const) for (const n of [20, 30, 40]) {
      const L = layout(n, w, h);
      const { dx, dy } = startNook(L);
      const x = L.cells[0].x + dx, y = L.cells[0].y + dy;
      expect(Math.abs(dx) + Math.abs(dy)).toBe(1);
      if (x >= 0 && y >= 0 && x < L.cols && y < L.rows) expect(L.cells.some((c) => c.x === x && c.y === y)).toBe(false);
    }
  });
});

describe('startSpot', () => {
  it('keeps every waiting piece off the Start square, inside the empty square beside it', () => {
    for (const [w, h] of [[1440, 900], [820, 1180], [1180, 820]] as const) for (const n of [20, 30, 40]) for (const count of [1, 2, 3, 4, 6, 10]) {
      const L = layout(n, w, h);
      for (let slot = 0; slot < count; slot++) {
        const p = startSpot(L, count, slot);
        const half = p.size / 2;
        // Clear of the Start square (half a square each way) by a gutter.
        expect(Math.max(Math.abs(p.x), Math.abs(p.y)) - half).toBeGreaterThanOrEqual(0.5 + 0.04);
        // Inside the neighbour square (centered one square away).
        expect(Math.max(Math.abs(p.x), Math.abs(p.y)) + half).toBeLessThanOrEqual(1.5);
      }
    }
  });
  it('centers every row of waiting pieces, the short last row too (3, 5, 7 teams)', () => {
    const L = layout(30, 1440, 900);
    const { dx } = startNook(L);
    for (const count of [2, 3, 4, 5, 7, 9]) {
      const spots = Array.from({ length: count }, (_, s) => startSpot(L, count, s));
      const rows = new Map<number, number[]>();
      for (const p of spots) {
        const along = Math.round((dx !== 0 ? p.x : p.y) * 1000), across = dx !== 0 ? p.y : p.x;
        rows.set(along, [...(rows.get(along) ?? []), across]);
      }
      for (const xs of rows.values()) expect(Math.abs(xs.reduce((a, b) => a + b, 0) / xs.length), `count ${count}`).toBeLessThan(1e-9);
    }
  });
});
