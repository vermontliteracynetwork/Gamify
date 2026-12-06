import { test, expect, type Page } from '@playwright/test';
import { answerSolo, finishSetup, openSetup, noPowerUps, showSetting, tapAway } from './setup';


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
  // One question a break (the default, owner 2026-12-05); its message plays,
  // then Continue, and the board comes back with new moves.
  await answerSolo(page);
  await expect(page.getByLabel('Moves left this round: 3')).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole('meter', { name: '0 of 3 moves made before the next question' })).toBeVisible();
  await expect(page.getByText(/moves? left$/)).toHaveCount(0);
  expect(problems).toEqual([]);
});

// A swap whose match takes in one of these squares ("row,col", from 0).
function findSwapTouching(g: number[][], squares: Set<string>): [[number, number], [number, number]] | null {
  const hits = (x: number[][]) => {
    for (let r = 0; r < x.length; r++) for (let c = 0; c < x[0].length; c++) {
      if (c + 2 < x[0].length && x[r][c] === x[r][c + 1] && x[r][c] === x[r][c + 2] && [0, 1, 2].some((k) => squares.has(`${r},${c + k}`))) return true;
      if (r + 2 < x.length && x[r][c] === x[r + 1][c] && x[r][c] === x[r + 2][c] && [0, 1, 2].some((k) => squares.has(`${r + k},${c}`))) return true;
    }
    return false;
  };
  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) {
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc;
      if (r2 >= g.length || c2 >= g[0].length) continue;
      const x = g.map((row) => [...row]);
      [x[r][c], x[r2][c2]] = [x[r2][c2], x[r][c]];
      if (hits(x)) return [[r, c], [r2, c2]];
    }
  }
  return null;
}

// One move, steady on slow machines: the grid is read only once the board has
// settled (falling pieces read mid-fall give a stale grid, so the swap made no
// match and the move never counted); a swap that does not count is read again.
async function makeMove(page: Page, cell: (r: number, c: number) => ReturnType<Page['getByRole']>, left: number, pick: (g: number[][]) => [[number, number], [number, number]] | null) {
  await expect(page.getByLabel(`Moves left this round: ${left}`)).toBeVisible({ timeout: 15000 });
  for (let tryNo = 0; tryNo < 4; tryNo++) {
    await expect(cell(0, 0)).toBeEnabled({ timeout: 15000 });
    let before = '', now = await page.getByRole('gridcell').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')).join('|'));
    for (let k = 0; k < 20 && now !== before; k++) { await page.waitForTimeout(250); before = now; now = await page.getByRole('gridcell').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')).join('|')); }
    const swap = pick(await readGrid(page));
    if (!swap) throw new Error('no swap on the board');
    await cell(...swap[0]).click();
    await cell(...swap[1]).click();
    const counted = await page.getByLabel(left > 1 ? `Moves left this round: ${left - 1}` : /Moves left this round: 0|^[A-D] /).first()
      .waitFor({ timeout: 6000 }).then(() => true, () => false);
    if (counted || await page.getByRole('dialog').isVisible()) return;
  }
  throw new Error(`move with ${left} left never counted`);
}

// The power-up chart (owner, 2026-12-05): Match Three has exactly Double Star
// and Tornado. They sit on the board, never in a cell (owner, 2026-12-05): on
// a corner where 4 squares meet, and a match in one of those squares sets it
// off. Luck is forced low (every roll under the power-up chance) only while
// the question break's answers go in, so that break brings the one power-up
// left switched on; boards are made with real luck.
for (const pw of [
  { name: 'Tornado', off: 'Double Star', note: 'Tornado! The pieces are all mixed up.' },
  { name: 'Double Star', off: 'Tornado', note: 'Your next match scores double!' },
]) {
  test(`Match Three: ${pw.name} lands on a corner and a match beside it sets it off`, async ({ page }, info) => {
    test.setTimeout(150_000);
    await page.addInitScript(() => {
      const real = Math.random;
      Math.random = () => ((window as unknown as { lowLuck?: boolean }).lowLuck ? 0.05 : real());
      localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus', 'setup:match-three': { powerUps: true, powerOff: [], moves: 6 } }));
    });
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(e.message));
    await openSetup(page, '/games/match-three');
    // Exactly the chart's two power-ups, each with its own switch.
    const cards = page.getByRole('switch');
    await showSetting(page, cards.first());
    await expect(cards).toHaveCount(2);
    await expect(page.getByRole('switch', { name: /^Double Star: / })).toBeVisible();
    await expect(page.getByRole('switch', { name: /^Tornado: / })).toBeVisible();
    await page.screenshot({ path: `test-results/m3-powerups-setup-${info.project.name}.png` });
    await page.getByRole('switch', { name: new RegExp(`^${pw.off}:`) }).click();
    await expect(page.getByRole('switch', { name: new RegExp(`^${pw.off}:`) })).toHaveAttribute('aria-checked', 'false');
    await finishSetup(page);
    const cell = (r: number, c: number) => page.getByRole('gridcell', { name: new RegExp(`row ${r + 1}, column ${c + 1}(,|$)`) });
    for (let move = 0; move < 6; move++) await makeMove(page, cell, 6 - move, (g) => findSwap(g));
    // Low luck only once the question is up (a board refill with it would never end).
    await expect(page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first()).toBeVisible({ timeout: 15000 });
    await page.evaluate(() => { (window as unknown as { lowLuck?: boolean }).lowLuck = true; });
    await answerSolo(page); // one question a break (owner, 2026-12-05)
    // The card says it is on the board; a tap anywhere closes it.
    const card = page.getByRole('dialog').filter({ hasText: `${pw.name} is on the board` });
    await expect(card).toBeVisible({ timeout: 8000 });
    await page.evaluate(() => { (window as unknown as { lowLuck?: boolean }).lowLuck = false; });
    await tapAway(page, card);
    // No held tray: the power-up sits on a board corner, not in a cell.
    await expect(page.getByRole('group', { name: 'Power-ups' })).toHaveCount(0);
    const badge = page.locator('[data-badge]');
    await expect(badge).toHaveCount(1);
    await expect(badge).toHaveAttribute('aria-label', new RegExp(`^${pw.name} power-up on the corner`));
    const [cr, cc] = (await badge.getAttribute('data-badge'))!.split(',').map(Number);
    expect(cr).toBeGreaterThanOrEqual(2); expect(cc).toBeGreaterThanOrEqual(2);
    const b = (await badge.boundingBox())!;
    const cellBox = (await cell(cr, cc).boundingBox())!;
    // Its middle is on the corner where the 4 squares meet (the bob moves it a little up and down).
    expect(Math.abs(b.x + b.width / 2 - cellBox.x)).toBeLessThan(cellBox.width * 0.2);
    expect(Math.abs(b.y + b.height / 2 - cellBox.y)).toBeLessThan(cellBox.height * 0.35);
    await page.screenshot({ path: `test-results/m3-badge-${info.project.name}.png` });
    const squares = new Set([`${cr - 1},${cc - 1}`, `${cr - 1},${cc}`, `${cr},${cc - 1}`, `${cr},${cc}`]);
    // Match beside it (or, with no such swap, any match until a chain reaches it).
    let engaged = false, noted = false;
    for (let move = 0; move < 6 && !engaged; move++) {
      let touching: ReturnType<typeof findSwapTouching> = null;
      await makeMove(page, cell, 6 - move, (grid) => { touching = findSwapTouching(grid, squares); return touching ?? findSwap(grid); });
      if (touching) {
        // Frames of the engage moment: the burst, the badge leaving, then the power.
        for (let f = 0; f < 8; f++) { await page.screenshot({ path: `test-results/m3-engage-${pw.name.replace(' ', '')}-${info.project.name}-${f}.png` }); await page.waitForTimeout(140); }
        await expect(page.getByRole('status').filter({ hasText: pw.note })).toBeVisible({ timeout: 8000 });
        noted = true;
      }
      await page.waitForTimeout(2500); // the chain settles
      engaged = (await badge.count()) === 0;
    }
    expect(engaged).toBe(true);
    if (!noted) await expect(page.getByRole('status').filter({ hasText: pw.note })).toBeVisible({ timeout: 8000 });
    await expect(page.locator('[data-tornado]')).toHaveCount(0, { timeout: 6000 });
    expect(problems).toEqual([]);
  });
}

// Last, so a test's own settings (like the plan) are written first.
test.beforeEach(async ({ page }) => { await noPowerUps(page, 'match-three'); });
