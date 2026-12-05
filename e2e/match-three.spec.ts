import { test, expect, type Page } from '@playwright/test';
import { answerSolo, finishSetup, openSetup, noPowerUps } from './setup';


const KINDS = ['Blue diamond', 'Pink crystal', 'Green crystal', 'Yellow triangle', 'Purple gem', 'Orange square'];

async function readGrid(page: Page): Promise<number[][]> {
  const labels = await page.getByRole('gridcell').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
  const grid: number[][] = [];
  for (const l of labels) {
    const m = /^(.+), row (\d+), column (\d+)/.exec(l)!;
    (grid[+m[2] - 1] ??= [])[+m[3] - 1] = KINDS.indexOf(m[1].split(', ')[0]);
  }
  return grid;
}

function findSwap(g: number[][]): [[number, number], [number, number]] | null {
  const runs = (x: number[][]) => {
    for (let r = 0; r < x.length; r++) for (let c = 0; c < x[0].length; c++) {
      if (c + 2 < x[0].length && x[r][c] === x[r][c + 1] && x[r][c] === x[r][c + 2]) return true;
      if (r + 2 < x.length && x[r][c] === x[r + 1][c] && x[r][c] === x[r + 2][c]) return true;
    }
    return false;
  };
  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) {
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc;
      if (r2 >= g.length || c2 >= g[0].length) continue;
      const x = g.map((row) => [...row]);
      [x[r][c], x[r2][c2]] = [x[r2][c2], x[r][c]];
      if (runs(x)) return [[r, c], [r2, c2]];
    }
  }
  return null;
}

test('Match Three: swaps make matches, a round ends in a question break', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/games/match-three');
  await page.screenshot({ path: `test-results/bakery-welcome-${info.project.name}.png` });
  await openSetup(page, '/games/match-three');
  await finishSetup(page);
  await expect(page.getByRole('gridcell')).toHaveCount(49);
  await page.screenshot({ path: `test-results/bakery-start-${info.project.name}.png`, fullPage: true });

  for (let move = 0; move < 3; move++) {
    await expect(page.getByLabel(`Moves left this round: ${3 - move}`)).toBeVisible({ timeout: 8000 });
    await expect(page.getByRole('meter', { name: `${move} of 3 moves made before the next question` })).toBeVisible();
    const swap = findSwap(await readGrid(page))!;
    const cell = (r: number, c: number) => page.getByRole('gridcell', { name: new RegExp(`row ${r + 1}, column ${c + 1}(,|$)`) });
    await cell(...swap[0]).click();
    await cell(...swap[1]).click();
    if (move === 0 && info.project.name === 'ipad-portrait') {
      // Frame check of the swap, pop and fall.
      for (let f = 0; f < 8; f++) {
        await page.screenshot({ path: `test-results/bakery-frame-${f}.png`, clip: { x: 24, y: 160, width: 532, height: 532 } });
        await page.waitForTimeout(90);
      }
    }
  }
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 10_000 });
  // No read-first countdown (owner, 2026-12-04): the answers are up at once.
  await expect(page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first()).toBeVisible();
  await expect(page.getByText('Read the question')).toHaveCount(0);
  // The meter pill shows the score as XP and a star for each move made (owner, 2026-12-04).
  expect(Number((await page.getByLabel(/^\d+ points$/).first().getAttribute('aria-label'))!.split(' ')[0])).toBeGreaterThan(0);
  await expect(page.getByRole('meter', { name: '3 of 3 moves made before the next question' })).toHaveAttribute('aria-valuenow', '3');
  // Two questions a break (the default); each answer's message plays, then
  // Continue, and the board comes back with new moves.
  for (let k = 0; k < 2; k++) await answerSolo(page);
  await expect(page.getByLabel('Moves left this round: 3')).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole('meter', { name: '0 of 3 moves made before the next question' })).toBeVisible();
  await expect(page.getByText(/moves? left$/)).toHaveCount(0);
  expect(problems).toEqual([]);
});

// Last, so a test's own settings (like the plan) are written first.
test.beforeEach(async ({ page }) => { await noPowerUps(page, 'match-three'); });
