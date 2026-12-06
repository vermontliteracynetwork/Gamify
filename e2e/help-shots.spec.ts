import { test, expect } from '@playwright/test';
import { HOW_TO_PLAY } from '../src/public/howToPlay';
import { answerSolo, finishSetup, openSetup } from './setup';

// Screenshots for the How to Play articles (public/help/<game>-<shot>.png),
// taken from the real games at a laptop size. Run on purpose only:
//   HELP_SHOTS=1 npx playwright test e2e/help-shots.spec.ts --project=laptop

for (const h of HOW_TO_PLAY) {
  test(`help shots: ${h.gameId}`, async ({ page }, info) => {
    test.skip(!process.env.HELP_SHOTS || info.project.name !== 'laptop', 'made on purpose, at laptop size');
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((id) => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro', [`setup:${id}`]: { powerUps: false } })); }, h.gameId);
    const shot = (name: string) => page.screenshot({ path: `public/help/${h.gameId}-${name}.png` });
    await page.goto(`/games/${h.gameId}`);
    // Wait until the welcome screen has finished appearing (a faded title was
    // caught once, Quality Reviewer 2026-12-06).
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(2000);
    await shot('welcome');
    await openSetup(page, `/games/${h.gameId}`);
    await page.waitForTimeout(400);
    await shot('setup');
    // Territory is Live only: its last step opens a class lobby, not a game on this device.
    if (h.gameId === 'territory') return;
    await finishSetup(page);
    await page.waitForTimeout(800);
    // The turn card (icon only) comes first in team games; tap it away.
    const start = page.getByRole('button', { name: 'Tap to start' });
    if (await start.waitFor({ timeout: 3000 }).then(() => true, () => false)) { await start.click(); await page.waitForTimeout(500); }
    if (h.gameId === 'cast-catch') {
      await page.getByRole('button', { name: /^Cast/ }).click();
      await page.waitForTimeout(700);
      await page.getByRole('button', { name: /^Stop/ }).click().catch(() => {});
    }
    const dialog = page.getByRole('dialog');
    // Match Three starts on the board; its questions come when moves run out.
    if (!(await dialog.getByRole('button', { name: /^[A-D] / }).first().isVisible({ timeout: 4000 }).catch(() => false))) { await shot('play'); return; }
    await expect(dialog.getByRole('button', { name: /^[A-D] / }).first()).toBeVisible({ timeout: 10000 });
    await page.waitForTimeout(1800);
    await shot('question');
    // The answer stays up until Continue is tapped (teacher, 2026-12-04).
    await answerSolo(page);
    await page.waitForTimeout(2500);
    // Game Show: a right answer picks a card to turn over.
    if (h.gameId === 'game-show') { await page.getByRole('button', { name: /^Card 1(,|$)/ }).click(); await page.waitForTimeout(2500); }
    if (await page.getByRole('dialog').getByRole('button', { name: 'OK' }).isVisible()) await page.getByRole('dialog').getByRole('button', { name: 'OK' }).click();
    await page.waitForTimeout(600);
    await shot('play');
  });
}
