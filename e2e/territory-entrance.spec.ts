import { test, expect, type Page } from '@playwright/test';
import { answerSolo } from './setup';

// Territory's entrance is drawn on the background (owner, 2026-12-05): after
// the background is uploaded a red asterisk shows and the paintbrush turns
// red; it opens the paintbrush editor on the Setting tool (a red pen); the
// line drawn across the entrance is where invaders "shrink grow" in. The theme
// cannot be saved until the entrance is drawn.

// A 1280 x 800 living room with a dark mouse hole in the wall, made in the page.
async function background(page: Page): Promise<Buffer> {
  const data = await page.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 800;
    const x = cv.getContext('2d')!;
    x.fillStyle = '#bfe3f5'; x.fillRect(0, 0, 1280, 800);
    x.fillStyle = '#f3cd8c'; x.fillRect(0, 267, 1280, 533);
    x.fillStyle = '#3b2a1a'; x.beginPath(); x.ellipse(320, 267, 60, 70, 0, Math.PI, 0); x.fill();
    return cv.toDataURL('image/png').split(',')[1];
  });
  return Buffer.from(data, 'base64');
}

test('Territory Theme Builder: the entrance is a required red-pen setting on the background, and invaders grow in there', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro', 'welcome-seen': true })); });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));

  await page.goto('/teacher/themes/territory');
  // "Don't say room, say background"; no separate Entrance piece.
  await expect(page.getByRole('button', { name: 'Add a picture for Background' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Add a picture for (Room|Entrance)/ })).toHaveCount(0);
  await page.locator('input[type=file]').first().setInputFiles({ name: 'room.png', mimeType: 'image/png', buffer: await background(page) });

  // Red asterisk and red paintbrush; saving is blocked and says why.
  const red = page.getByRole('button', { name: 'Background: draw the entrance (required)' });
  await expect(red).toBeVisible();
  await expect(red).toHaveCSS('background-color', 'rgb(229, 57, 53)');
  await expect(page.getByText('Draw the entrance on the background before you save', { exact: false })).toBeVisible();
  await page.screenshot({ path: `test-results/territory-entrance-needed-${info.project.name}.png` });
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByLabel('Theme name').fill('Cats and Mice');
  await expect(page.getByRole('button', { name: 'Save theme' })).toBeDisabled();
  await page.getByRole('tab', { name: 'Edit' }).click();

  // The red paintbrush opens the editor already on the Setting tool.
  await red.click();
  const studio = page.getByRole('dialog', { name: 'Draw: Background' });
  await expect(studio).toBeVisible();
  await expect(studio.getByRole('radio', { name: /^Setting: Entrance/ })).toHaveAttribute('aria-checked', 'true');
  const box = (await studio.locator('canvas').boundingBox())!;
  // Across the mouse hole (the hole is centered at 25% across, a third down).
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.333);
  await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(box.x + box.width * (0.2 + 0.0125 * k), box.y + box.height * 0.333);
  await page.mouse.up();
  await expect(studio.locator('[data-setting-line]')).toBeVisible();
  await expect(studio.getByText('The entrance is set.', { exact: false })).toBeVisible();
  await page.screenshot({ path: `test-results/territory-entrance-drawn-${info.project.name}.png` });
  await studio.getByRole('button', { name: 'Use this picture' }).click();
  await expect(studio).toHaveCount(0);

  // The red state clears, the preview shows the entrance, and the theme saves.
  await expect(page.getByRole('button', { name: 'Draw the Background' })).toBeVisible();
  await expect(page.getByText('Draw the entrance on the background before you save', { exact: false })).toHaveCount(0);
  await expect(page.locator('[data-entrance-line]')).toBeVisible();
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByRole('button', { name: 'Save theme' }).click();
  await expect(page.getByText('Saved Cats and Mice.', { exact: false })).toBeVisible();

  // Play with the theme: an invader appears at the drawn entrance.
  await page.goto('/games/territory');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.getByRole('radio', { name: /Cats and Mice/ }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('radio', { name: /^Cooperative/ }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('radio', { name: 'Fast' }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: 'Open the live lobby' }).click();
  const code = (await page.getByLabel(/^Game code [A-Z]{5}$/).getAttribute('aria-label'))!.replace(/\W/g, '').slice(-5);
  const kid = await context.newPage();
  await kid.goto(`/join/${code}`);
  await kid.getByRole('button', { name: /Play/ }).last().click();
  await page.getByRole('button', { name: /^Let (?!everyone).* in$/ }).click();
  await page.getByRole('button', { name: /Start the game/ }).click();
  await expect(kid).toHaveURL(/\/games\/territory/);
  await answerSolo(kid);

  // An invader grows in: it starts small at the entrance (a quarter across, a third down).
  const invader = page.locator('[data-piece=invader]').first();
  await expect(invader).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('progressbar', { name: 'Mice caught toward the class goal' })).toHaveAttribute('aria-valuenow', '1', { timeout: 30_000 });
  await page.screenshot({ path: `test-results/territory-entrance-play-${info.project.name}.png` });
  // Every piece plays in the bottom two thirds of the screen.
  const vh = page.viewportSize()!.height;
  for (const b of await page.locator('[data-piece]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().bottom))) expect(b).toBeGreaterThanOrEqual(vh / 3 - 4);
  expect(problems).toEqual([]);
});
