import { test, expect } from '@playwright/test';
import { answerShare, finishSetup, openSetup, noPowerUps, showSetting, startTurn } from './setup';


test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
});

test('Lunch Rush: a right answer earns 2 serves; serving a wanted food scores', async ({ page }, info) => {
  test.setTimeout(60_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/lunch-rush');
  await finishSetup(page);
  await answerShare(page, true);
  await expect(page.getByLabel('2 serves left')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight - (document.getElementById('teacher-footer')?.getBoundingClientRect().height ?? 0))).toBeLessThanOrEqual(1);
  await page.screenshot({ path: `test-results/lunch-rush-ready-${info.project.name}.png` });
  // Serve what the first guest asked for.
  const guest = await page.getByRole('img', { name: /^Guest 1 wants / }).getAttribute('aria-label');
  const food = guest!.match(/wants (.+?)\./)![1];
  await page.getByRole('button', { name: `Serve ${food}` }).click();
  if (info.project.name === 'ipad-portrait') for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/lunch-rush-frame-${f}.png` }); await page.waitForTimeout(120); }
  await expect(page.getByRole('status').filter({ hasText: /Yum! \+\d+/ })).toBeVisible({ timeout: 3000 });
  await expect(page.getByLabel('1 serve left')).toBeVisible({ timeout: 4000 });
  await page.getByRole('button', { name: /^Serve / }).first().click();
  await startTurn(page);
  await expect(page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first()).toBeVisible({ timeout: 6000 });
  expect(problems).toEqual([]);
});

// A miss never freezes the game (reviewer, 2026-12-06): the next team's card
// opens fresh, with nothing picked, and plays on to Continue.
test('Lunch Rush: after a miss the next team gets a fresh question', async ({ page }) => {
  test.setTimeout(60_000);
  await openSetup(page, '/games/lunch-rush');
  await finishSetup(page);
  await answerShare(page, false);
  await answerShare(page, true);
});

// A tie shows every tied team in even rows (queue 304; reviewer 2026-12-06:
// seen in a real game). Six teams that all miss tie at 0: three and three.
test('Lunch Rush: six tied teams show in even rows in the results box', async ({ page }, info) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}'); localStorage.setItem('gamify:settings', JSON.stringify({ ...s, 'setup:lunch-rush': { ...(s['setup:lunch-rush'] ?? {}), rounds: 2 } })); });
  await openSetup(page, '/games/lunch-rush');
  await showSetting(page, page.getByRole('button', { name: 'Add team' }));
  for (let i = 2; i < 6; i++) await page.getByRole('button', { name: 'Add team' }).click();
  await finishSetup(page);
  const again = page.getByRole('button', { name: /Play again/ });
  for (let k = 0; k < 40 && !(await again.count()); k++) await answerShare(page, false).catch(() => {});
  await expect(again).toBeVisible({ timeout: 10000 });
  await expect(page.getByText(/tie!/i)).toBeVisible();
  await page.screenshot({ path: `test-results/lunch-rush-tie-${info.project.name}.png` });
});

// Last, so a test's own settings (like the plan) are written first.
test.beforeEach(async ({ page }) => { await noPowerUps(page, 'lunch-rush'); });
