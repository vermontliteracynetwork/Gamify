import { showPiece } from './setup';
import { test, expect } from '@playwright/test';

test('Theme Builder: a Game Show theme edits its own power-ups: art, a name and an action', async ({ page }, info) => {
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByLabel('Theme name').fill('Silly Lanes');
  await page.getByRole('tab', { name: 'Edit' }).click();
  // Power-ups are edited on the Edit tab with the pieces, always the game's own (owner, 2026-11-28).
  await expect(page.getByRole('tab', { name: 'Power-ups' })).toHaveCount(0);
  // No piece search (teacher, 2026-12-04): page to the power-ups; the first is Double Star.
  await showPiece(page, page.getByLabel('Name', { exact: true }));
  await expect(page.getByLabel('Name', { exact: true }).first()).toHaveValue('Double Star');
  // No add, delete, motion, color or Classic example.
  await expect(page.getByRole('button', { name: 'Add a power-up' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Remove power-up' })).toHaveCount(0);
  await expect(page.getByLabel('How it moves')).toHaveCount(0);
  await expect(page.getByLabel('How often')).toHaveCount(0);
  await expect(page.getByText(/Classic example/)).toHaveCount(0);
  await page.getByLabel('Name', { exact: true }).first().fill('Lucky strike');
  await page.getByRole('combobox').first().selectOption({ label: 'Bonus points' });
  // The design-system slider (Quality Reviewer, 2026-12-04), labelled "Points".
  await page.getByRole('slider', { name: /^Points/ }).first().fill('150');
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!; x.fillStyle = '#f6a5c0'; x.fillRect(0, 0, 64, 64); return c.toDataURL('image/png').split(',')[1]; });
  await page.locator('input[type=file]').last().setInputFiles({ name: 'strike.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await page.screenshot({ path: `test-results/powerups-${info.project.name}.png` });
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByRole('button', { name: 'Save theme' }).click();
  await expect(page.getByText('Saved Silly Lanes.', { exact: false })).toBeVisible();
  const saved = await page.evaluate(() => JSON.stringify(localStorage));
  expect(saved).toContain('Lucky strike');
  expect(saved).toMatch(/amount\W+150/);
  expect(problems).toEqual([]);
});
