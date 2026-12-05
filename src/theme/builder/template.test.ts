import { describe, expect, it } from 'vitest';
import { boardZones, codeBits, outlineBox, pageSize, sideways } from './template';
import { homography, project } from './scan';

describe('board zones on backgrounds (teacher, 2026-12-04)', () => {
  it('every measured background zone sits inside its picture', async () => {
    const { ALL_GAMES } = await import('../../games/registry');
    for (const g of ALL_GAMES) {
      const bg = g.themePieces.find((p) => p.id === 'background');
      for (const z of bg?.covered ?? []) {
        expect(z.x).toBeGreaterThanOrEqual(0); expect(z.y).toBeGreaterThanOrEqual(0);
        expect(z.x + z.w).toBeLessThanOrEqual(1.0001); expect(z.y + z.h).toBeLessThanOrEqual(1.0001);
        expect(z.w * z.h).toBeGreaterThan(0);
      }
    }
  });

  // Only the board is marked (owner, 2026-12-04: "cover only where the game
  // is with a black area. otherwise, no checkers or anything so the space is
  // actually usable"): no piece carries a cut-off box any more.
  it('no piece marks a cut-off area', async () => {
    const { ALL_GAMES } = await import('../../games/registry');
    const { templatePieces } = await import('./template');
    for (const g of ALL_GAMES) for (const p of templatePieces(g)) expect(p.safe, `${g.id} ${p.id}`).toBeUndefined();
  });

  it('maps zones onto the page box', () => {
    const box = { x: 100, y: 200, width: 1000, height: 500 };
    const z = boardZones({ covered: [{ x: 0.1, y: 0.2, w: 0.5, h: 0.4 }] }, box);
    expect(z.covered[0]).toEqual({ x: 200, y: 300, width: 500, height: 200, round: false, card: false });
    expect(boardZones({}, box).covered).toEqual([]);
  });

  it('prints the board area black with its label in the digital PDF', async () => {
    const { templatePdf } = await import('./templatePdf');
    const pdf = new TextDecoder().decode(templatePdf([{ id: 'background', label: 'Background', width: 1600, height: 1200, hint: 'Behind the board', covered: [{ x: 0.2, y: 0.2, w: 0.6, h: 0.6 }] }]));
    expect(pdf).toContain('re f');
    expect(pdf).toMatch(/\(Game board( goes here)?\) Tj/);
    // No gray checks and no cut-off note (owner, 2026-12-04).
    expect(pdf).not.toContain('(May be cut off) Tj');
    expect(pdf).not.toContain('W* n');
    // No dotted border around the outside (owner, 2026-12-05).
    expect(pdf).not.toContain(' re S');
  });
});

describe('theme template', () => {
  it('fits each piece outline inside the page at its own shape', () => {
    for (const p of [{ width: 1920, height: 1080 }, { width: 128, height: 128 }, { width: 300, height: 220 }]) {
      const b = outlineBox(p), pg = pageSize(sideways(p));
      expect(b.width / b.height).toBeCloseTo(p.width / p.height, 5);
      expect(b.x).toBeGreaterThan(0);
      expect(b.x + b.width).toBeLessThan(pg.width);
      expect(b.y + b.height).toBeLessThan(pg.height);
    }
  });

  it('prints wide scenes on a sideways page that they fill', () => {
    expect(sideways({ id: 'background', width: 1920, height: 1080 })).toBe(true);
    expect(sideways({ id: 'dice', width: 1200, height: 200 })).toBe(false);
    expect(sideways({ id: 'card-back', width: 300, height: 220 })).toBe(false);
    expect(sideways({ id: 'background', width: 1280, height: 960 })).toBe(true);
    expect(sideways({ id: 'background', width: 1000, height: 1300 })).toBe(false);
    // Sideways only when the drawing really grows (Quality Reviewer, 2026-12-05).
    const area = (b: { width: number; height: number }) => b.width * b.height;
    expect(area(outlineBox({ id: 'background', width: 1280, height: 960 }, true))).toBeGreaterThan(1.15 * area(outlineBox({ id: 'background', width: 1280, height: 960 }, false)));
    const b = outlineBox({ id: 'background', width: 1280, height: 720 });
    expect(b.width).toBeGreaterThan(1800); // was 1400 on an upright page
  });

  it('writes page numbers as five bits', () => {
    expect(codeBits(1)).toEqual([0, 0, 0, 0, 1]);
    expect(codeBits(6)).toEqual([0, 0, 1, 1, 0]);
  });

  it('maps a tilted photo back onto the page', () => {
    const page: [number, number][] = [[0, 0], [100, 0], [100, 100], [0, 100]];
    const photo: [number, number][] = [[10, 20], [210, 30], [200, 240], [5, 220]];
    const h = homography(page, photo);
    page.forEach((p, i) => {
      const [u, v] = project(h, ...p);
      expect(u).toBeCloseTo(photo[i][0], 6);
      expect(v).toBeCloseTo(photo[i][1], 6);
    });
  });
});

describe('sideways template pages (Quality Reviewer, 2026-12-05)', () => {
  it('every sideways piece hint fits on one line above its outline', async () => {
    const { ALL_GAMES } = await import('../../games/registry');
    const { templatePieces } = await import('./template');
    for (const g of ALL_GAMES) for (const p of templatePieces(g)) {
      if (sideways(p)) expect(`${g.id} ${p.id}: ${p.hint ?? ''}`.length - g.id.length - p.id.length - 3).toBeLessThanOrEqual(66);
    }
  });
});
