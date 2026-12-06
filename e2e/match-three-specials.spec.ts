import { test, expect, type Page } from '@playwright/test';
import { answerSolo, finishSetup, noPowerUps, openSetup } from './setup';

// Every special piece goes off in play (owner's Match Three rules, 2026-12-05,
// queue 312): 4 in a row or column makes the green gem (clears its row or
// column), 5 in an L or T makes the gold star (bursts the 3 by 3 twice), 5 in a
// straight line makes the purple crystals (clears every piece of one kind).
// The test starts from a fixed board, makes each shape, taps each special and
// keeps frames of each blast.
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
  // The rainbow is made last, so a later cascade does not set it off before it is tapped.
  const value = (s: number) => (s === 30 && want.has('line') ? 100 : s === 40 && want.has('burst') ? 90 : s === 50 && want.has('rainbow') ? 80 : s);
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

// A fixed first board (test-only key gamify:e2e-m3-board, read in
// src/games/match-three/matchThree.ts testBoard): one swap makes 5 in a row,
// one an L, one 4 in a row, with no match on the board before them.
const BOARD = [[0, 0, 1, 0, 0, 3, 1, 3], [5, 0, 0, 1, 4, 0, 2, 4], [0, 5, 1, 0, 0, 4, 3, 0], [2, 2, 3, 2, 1, 0, 5, 3], [0, 4, 2, 0, 1, 5, 4, 5], [4, 0, 4, 4, 5, 0, 4, 1], [0, 4, 1, 2, 4, 4, 5, 3], [1, 4, 0, 4, 2, 4, 4, 1]];

async function settle(page: Page) {
  await expect(page.getByRole('gridcell').first()).toBeEnabled({ timeout: 15000 });
  // The board says when it is busy (aria-busy) while pieces swap, pop and fall.
  // A question break keeps it busy: answer the question and play on.
  await page.waitForTimeout(150);
  const question = page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first();
  for (let k = 0; k < 80 && (await page.getByRole('grid', { name: 'Match Three' }).getAttribute('aria-busy')) === 'true'; k++) {
    if (await question.isVisible()) await answerSolo(page);
    else await page.waitForTimeout(250);
  }
  await expect(page.getByRole('grid', { name: 'Match Three' })).not.toHaveAttribute('aria-busy', 'true');
  const read = () => page.getByRole('gridcell').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')).join('|'));
  let before = '', now = await read();
  for (let k = 0; k < 24 && now !== before; k++) { await page.waitForTimeout(250); before = now; now = await read(); }
}

test('Match Three: each special piece is made and goes off in play', async ({ page }, info) => {
  test.skip(info.project.name !== 'ipad-landscape', 'one device is enough to watch every blast; the layout is checked in match-three.spec');
  test.setTimeout(300_000);
  await page.addInitScript(({ board, SEED }) => {
    const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
    localStorage.setItem('gamify:settings', JSON.stringify({ ...s, 'setup:match-three': { ...(s['setup:match-three'] ?? {}), moves: 15, rounds: 10, size: 8, powerUps: false } }));
    localStorage.setItem('gamify:e2e-m3-board', JSON.stringify(board));
    // The same refills every run: a seeded random, so each shape can always be made.
    let seed = Number(SEED);
    Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, { board: BOARD, SEED: process.env.M3_SEED ?? '7' });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/match-three');
  await finishSetup(page);
  const cell = (r: number, c: number) => page.getByRole('gridcell', { name: new RegExp(`row ${r + 1}, column ${c + 1}(,|$)`) });
  // Tap every special left on the board (the star bursts twice).
  const useLeftovers = async (tag: string) => {
    for (let n = 0; n < 4; n++) {
      await settle(page);
      const left = (await readGrid(page)).specials[0];
      if (!left) return;
      await cell(left.r, left.c).click();
      if (left.kind === 'burst') for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/m3-special-${tag}-burst2-${f}.png` }); await page.waitForTimeout(110); }
    }
  };
  // Make each shape, then tap the special it left like a power-up, with frames
  // of each blast. The rainbow comes first: the fixed board holds its 5 in a row.
  const seen: string[] = [];
  for (const kind of ['rainbow', 'burst', 'line']) {
    for (let n = 0; n < 30; n++) {
      await settle(page);
      const { g, specials } = await readGrid(page);
      const sp = specials.find((s) => s.kind === kind);
      if (sp) {
        await page.screenshot({ path: `test-results/m3-special-${kind}-made.png` });
        // Watch the blast itself: it must really show (Art Director, 2026-12-06:
        // a blast born at opacity 0 passed a screenshot-only test).
        await page.evaluate(() => {
          const w = window as unknown as { blastPeak: Record<string, number> };
          w.blastPeak = {};
          const look = () => document.querySelectorAll<HTMLElement>('[data-blast]').forEach((el) => {
            const k = el.dataset.blast!, o = parseFloat(getComputedStyle(el).opacity), r = el.getBoundingClientRect();
            if (r.width > 4 && r.height > 4) w.blastPeak[k] = Math.max(w.blastPeak[k] ?? 0, o);
          });
          const t0 = performance.now();
          const tick = () => { look(); if (performance.now() - t0 < 2500) requestAnimationFrame(tick); };
          requestAnimationFrame(tick);
        });
        await cell(sp.r, sp.c).click();
        for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/m3-special-${kind}-${f}.png` }); await page.waitForTimeout(110); }
        await page.waitForTimeout(1500);
        const peak = await page.evaluate(() => (window as unknown as { blastPeak: Record<string, number> }).blastPeak);
        const shown = kind === 'line' ? Math.max(peak.row ?? 0, peak.col ?? 0) : kind === 'burst' ? Math.max(peak.burst ?? 0, peak.burst2 ?? 0) : peak.rainbow ?? 0;
        expect(shown, `the ${kind} blast shows on screen (${JSON.stringify(peak)})`).toBeGreaterThan(0.5);
        seen.push(kind);
        break;
      }
      // Other specials a cascade made: use them first so the board is clear.
      if (specials.length) { await useLeftovers(kind); continue; }
      const swap = bestSwap(g, new Set([kind]))!;
      await cell(...swap[0]).click();
      await cell(...swap[1]).click();
    }
    await useLeftovers(kind);
  }
  await settle(page);
  console.log('specials made and tapped:', seen.join(', '));
  expect(seen).toEqual(['rainbow', 'burst', 'line']);
  // Every special was used: none is left on the board.
  expect((await readGrid(page)).specials).toEqual([]);
  expect(problems).toEqual([]);
});

test.beforeEach(async ({ page }) => { await noPowerUps(page, 'match-three'); });
