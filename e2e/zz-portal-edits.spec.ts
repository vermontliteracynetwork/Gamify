import { test, expect } from '@playwright/test';

// Teacher portal edits (teacher, 2026-12-04): Home slider, Reports cards, the sticker spotlight, no PIN.
test('portal edits: recommended themes slider, reports, sticker spotlight, account', async ({ page }, info) => {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await page.goto('/teacher');
  await expect(page.getByRole('link', { name: 'Write/import a question set' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recommended themes' })).toBeVisible();
  const row = page.getByRole('list', { name: 'Recommended themes' });
  const per = info.project.name === 'laptop' ? 5 : 3;
  await expect(row.getByRole('listitem')).toHaveCount(per);
  const firstName = await row.getByRole('listitem').first().innerText();
  await page.getByRole('button', { name: 'More themes' }).click();
  await page.waitForTimeout(700);
  await expect(row.getByRole('listitem').first()).not.toHaveText(firstName);
  await page.getByRole('heading', { name: 'Recommended themes' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `test-results/edits-home-${info.project.name}.png` });

  await page.goto('/teacher/achievements');
  await page.getByRole('button', { name: /See the sticker: Played your first game/ }).click();
  const dlg = page.getByRole('dialog', { name: 'Played your first game' });
  await expect(dlg).toBeVisible();
  for (const ms of [150, 500, 900, 1200, 1500, 2600]) {
    await page.waitForTimeout(ms === 150 ? 150 : ms - [150, 500, 900, 1200, 1500, 2600][[150, 500, 900, 1200, 1500, 2600].indexOf(ms) - 1]);
    await page.screenshot({ path: `test-results/edits-sticker-${info.project.name}-${ms}.png` });
  }
  await dlg.getByRole('button', { name: 'Close' }).click();
  await expect(dlg).toHaveCount(0);

  await page.goto('/teacher/account');
  await expect(page.getByText('Teacher PIN')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'You', exact: true })).toHaveCount(0);
  expect(problems).toEqual([]);
});
