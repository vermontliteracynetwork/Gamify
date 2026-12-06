import { test, expect } from '@playwright/test';
import { answerSolo, finishSetup, noPowerUps, openSetup } from './setup';

async function answerAll(page: import('@playwright/test').Page, n: number) {
  for (let k = 0; k < n; k++) await answerSolo(page);
}

test('Farm Grow: answers earn jobs, a watered seed grows each night and gets picked', async ({ page }, info) => {
  test.setTimeout(150_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/farm-grow');
  await finishSetup(page);
  // One question a day by default (owner, 2026-12-05); a right answer earns 2 jobs.
  await answerAll(page, 1);
  await expect(page.getByLabel('2 jobs left')).toBeVisible({ timeout: 8000 });
  await page.getByRole('radio', { name: /Pumpkin/ }).click();
  await page.getByRole('button', { name: 'Plot 5: empty, tap to plant' }).click();
  await page.getByRole('button', { name: 'Plot 5: Pumpkin, size 1, needs water' }).click();
  await expect(page.getByRole('button', { name: 'Plot 5: Pumpkin, size 1, watered' })).toBeVisible();
  await page.screenshot({ path: `test-results/farm-${info.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(1);
  // Three nights of watering ripen it.
  for (let night = 1; night <= 3; night++) {
    await page.getByRole('button', { name: 'End the day' }).click();
    await answerAll(page, 1);
    if (night < 3) await page.getByRole('button', { name: `Plot 5: Pumpkin, size ${night + 1}, needs water` }).click();
  }
  await page.getByRole('button', { name: 'Plot 5: Pumpkin, ready to pick' }).click();
  await expect(page.getByRole('status').filter({ hasText: /vines/ })).toBeVisible();
  await expect(page.getByText('Picked: 1')).toBeVisible();
  expect(problems).toEqual([]);
});

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro' })); });
});
// Last, so the plan above is written first.
test.beforeEach(async ({ page }) => { await noPowerUps(page, 'farm-grow'); });
