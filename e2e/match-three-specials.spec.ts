import { test, expect, type Page } from '@playwright/test';
import { answerSolo, finishSetup, noPowerUps, openSetup } from './setup';

// Every special piece goes off in play (owner's Match Three rules, 2026-12-05,
// queue 312): 4 in a row or column makes the green gem (clears its row or
// column), 5 in an L or T makes the gold star (bursts the 3 by 3 twice), 5 in a
// straight line makes the purple crystals (clears every piece of one kind).
// The test plays real boards, always taking the swap that makes the biggest
// shape, taps each special the moment it appears and keeps frames of each blast.
const KINDS = ['Blue diamond', 'Pink crystal', 'Green crystal', 'Yellow triangle', 'Purple gem', 'Orange square'];
const SPECIAL = /^Special piece, tap to (clear this row|clear this column|burst|clear one kind)/;
type Cell = number; // 0-5 a gem, -1 a special

async function readGrid(page: Page): Promise<{ g: Cell[][]; specials: { r: number; c: number; kind: string }[] }> {
  const labels = await page.getByRole('gridcell').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
  const g: Cell[][] = [];
  const specials: { r: number; c: number; kind: string }[] = [];
  for (const l of labels) {
    const m = /row (\d+), column (\d+)/.exec(l)!;
    const r = +m[1] - 1, c = +m[2] - 1;
    const sp = SPECIAL.exec(l);
    if (sp) specials.push({ r, c, kind: sp[1].includes('row') || sp[1].includes('column') ? 'line' : sp[1] === 'burst' ? 'burst' : 'rainbow' });
    (g[r] ??= [])[c] = sp ? -1 : KINDS.indexOf(l.split(', ')[0]);
  }
  return { g, specials };
}

// The size of the shape a swap makes at the two swapped cells: 5 straight
// scores highest, then an L or T, then 4, then 3.
function score(x: Cell[][], r: number, c: number): number {
  const k = x[r][c];
  if (k < 0) return 0;
  const run = (dr: number, dc: number) => { let n = 0, rr = r + dr, cc = c + dc; while (x[rr]?.[cc] === k) { n++; rr += dr; cc += dc; } return n; };
  const h = 1 + run(0, 1) + run(0, -1), v = 1 + run(1, 0) + run(-1, 0);
  if (h >= 5 || v >= 5) return 50;
  if (h >= 3 && v >= 3) return 40;
  if (h >= 4 || v >= 4) return 30;
  return h >= 3 || v >= 3 ? 10 : 0;
}

function bestSwap(g: Cell[][], want: Set<string>): [[number, number], [number, number]] | null {
  let best: [[number, number], [number, number]] | null = null, top = 0;
  const value = (s: number) => (s === 50 && want.has('rainbow') ? 100 : s === 40 && want.has('burst') ? 90 : s === 30 && want.has('line') ? 80 : s);
  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
    const r2 = r + dr, c2 = c + dc;
    if (r2 >= g.length || c2 >= g[0].length || g[r][c] < 0 || g[r2][c2] < 0) continue;
    const x = g.map((row) => [...row]);
    [x[r][c], x[r2][c2]] = [x[r2][c2], x[r][c]];
    const s = Math.max(value(score(x, r, c)), value(score(x, r2, c2)));
    if (s > top) { top = s; best = [[r, c], [r2, c2]]; }
  }
  return best;
}

test('Match Three: each special piece is made and goes off in play', async ({ page }, info) => {
  test.skip(info.project.name !== 'ipad-landscape', 'one device is enough to watch every blast; the layout is checked in match-three.spec');
  test.setTimeout(480_000);
  await page.addInitScript(() => {
    const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
    localStorage.setItem('gamify:settings', JSON.stringify({ ...s, 'setup:match-three': { ...(s['setup:match-three'] ?? {}), moves: 15, rounds: 10, size: 8, powerUps: false } }));
  });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/match-three');
  await finishSetup(page);
  const cell = (r: number, c: number) => page.getByRole('gridcell', { name: new RegExp(`row ${r + 1}, column ${c + 1}(,|$)`) });
  const want = new Set(['line', 'burst', 'rainbow']);
  const seen: string[] = [];
  for (let step = 0; step < 220 && want.size; step++) {
    // A question break: answer and go on.
    const q = page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first();
    if (await q.isVisible()) { await answerSolo(page); await page.waitForTimeout(800); continue; }
    if (await page.getByRole('dialog').filter({ hasText: /stars?|Play again/i }).getByRole('button', { name: 'Play again' }).isVisible()) break;
    const grid = page.getByRole('grid');
    if (!(await grid.isVisible()) || await cell(0, 0).isDisabled()) { await page.waitForTimeout(500); continue; }
    const { g, specials } = await readGrid(page);
    const ready = specials.find((s) => want.has(s.kind));
    if (ready) {
      // Tap it like a power-up: it goes off.
      await cell(ready.r, ready.c).click();
      for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/m3-special-${ready.kind}-${f}.png` }); await page.waitForTimeout(110); }
      want.delete(ready.kind); seen.push(ready.kind);
      await page.waitForTimeout(2200);
      continue;
    }
    const swap = bestSwap(g, want);
    if (!swap) { await page.waitForTimeout(600); continue; }
    await cell(...swap[0]).click();
    await cell(...swap[1]).click();
    await page.waitForTimeout(1600);
  }
  console.log('specials fired:', seen.join(', '));
  expect(seen).toEqual(expect.arrayContaining(['line', 'burst', 'rainbow']));
  expect(problems).toEqual([]);
});

test.beforeEach(async ({ page }) => { await noPowerUps(page, 'match-three'); });
