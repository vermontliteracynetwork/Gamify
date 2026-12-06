import { test, expect } from '@playwright/test';

// Game Show is iPad and computer only (owner, 2026-12-05, queue 241): on a
// phone the device check names it; on an iPad or computer it says nothing.
test('device check: on a phone it names the games that need a bigger screen', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/check');
  await expect(page.getByText('Games for bigger screens: Game Show')).toBeVisible();
  await page.screenshot({ path: `test-results/check-phone-${info.project.name}.png` });
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto('/check');
  await expect(page.getByText('Screen size', { exact: false })).toBeVisible();
  await expect(page.getByText('Games for bigger screens', { exact: false })).toHaveCount(0);
  // A short laptop window is still a computer (reviewer, 2026-12-06).
  await page.setViewportSize({ width: 1190, height: 540 });
  await page.goto('/check');
  await expect(page.getByText('Screen size', { exact: false })).toBeVisible();
  await expect(page.getByText('Games for bigger screens', { exact: false })).toHaveCount(0);
});
