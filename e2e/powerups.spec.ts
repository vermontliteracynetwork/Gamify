import { showPiece } from './setup';
import { test, expect } from '@playwright/test';

// No custom power-ups (owner, 2026-12-05: "REMOVE CUSTOM POWER UP FROM ALL
// GAMES ... they should only be able to rename and retexture"): every default
// power-up is its own piece card, like the Question background card, with a
// name field and no action to pick.
test('Theme Builder: a Game Show theme renames and retextures its own power-ups, never changes what they do', async ({ page }, info) => {
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByLabel('Theme name').fill('Silly Lanes');
  await page.getByRole('tab', { name: 'Edit' }).click();
  await expect(page.getByRole('tab', { name: 'Power-ups' })).toHaveCount(0);
  // No piece search (teacher, 2026-12-04): page to the power-ups; the first is Double Star.
  const first = page.getByLabel('Name for Double Star');
  await showPiece(page, first);
  await expect(first).toHaveValue('Double Star');
  // The same card as every piece: the upload box, the paintbrush and the see-through dot.
  await expect(page.getByRole('button', { name: /^Add a picture for .*Double Star/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Draw the .*Double Star/ })).toBeVisible();
  // No action, number, add, delete, motion or custom slot.
  await expect(page.getByRole('combobox')).toHaveCount(0);
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(page.getByText(/^Action$/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Add a power-up' })).toHaveCount(0);
  await expect(page.getByLabel('How it moves')).toHaveCount(0);
  await expect(page.getByText(/Your own power-up/)).toHaveCount(0);
  await first.fill('Lucky strike');
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!; x.fillStyle = '#f6a5c0'; x.fillRect(0, 0, 64, 64); return c.toDataURL('image/png').split(',')[1]; });
  await page.getByRole('button', { name: /^Add a picture for .*Double Star/ }).locator('xpath=following-sibling::input[@type="file"][1]').setInputFiles({ name: 'strike.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await expect(page.getByLabel('Added', { exact: true })).toHaveCount(1);
  await page.screenshot({ path: `test-results/powerups-${info.project.name}.png` });
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByRole('button', { name: 'Save theme' }).click();
  await expect(page.getByText('Saved Silly Lanes.', { exact: false })).toBeVisible();
  const saved = await page.evaluate(() => JSON.stringify(localStorage));
  expect(saved).toContain('Lucky strike');
  expect(saved).toMatch(/Lucky strike\W+ability\W+double/);
  expect(problems).toEqual([]);
});

// Old themes with a custom power-up or a changed action still load: the
// extra is ignored and the default action wins.
test('an old theme with a custom power-up and a changed action still plays its defaults', async ({ page }) => {
  await page.addInitScript(() => {
    const items = [
      { id: 'classic-double', name: 'Zapper', ability: 'everyone', amount: 99, motion: 'spin' },
      ...[2, 3, 4, 5, 6].map((n) => ({ id: `old-${n}`, name: `Old ${n}`, ability: 'bonus', motion: 'bob' })),
      // A custom seventh power-up from the old "Power-up 6" style slots.
      { id: 'old-custom', name: 'My Own Thing', ability: 'bonus', amount: 7, motion: 'bob' },
    ];
    const colors = { background: '#a9b4f5', backgroundText: '#1d1a33', surface: '#fffdf7', text: '#1d1a33', accent: '#fff1b8', accentText: '#1d1a33', success: '#1f7a45', miss: '#9b2c3a' };
    localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus', 'made-themes': [{ id: 'old-theme', gameId: 'game-show', name: 'Old Look', source: 'custom', colors, fonts: { display: 'Grow Year', body: 'Inclusive Sans' }, backdrop: { kind: 'color' }, celebration: 'confetti', pieces: {}, items }] }));
  });
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/teacher/themes/game-show?id=old-theme');
  await showPiece(page, page.getByLabel('Name for Double Star'));
  await expect(page.getByLabel('Name for Double Star')).toHaveValue('Zapper');
  // Its action is still the default's (doubles), not the saved "points for everyone".
  await expect(page.getByText("What it does: The team's score doubles", { exact: false })).toHaveCount(1);
  await expect(page.locator('input[value="My Own Thing"]')).toHaveCount(0);
  expect(problems).toEqual([]);
});
