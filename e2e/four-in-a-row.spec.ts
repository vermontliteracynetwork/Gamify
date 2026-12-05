import { test, expect } from '@playwright/test';
import { answerSolo, finishSetup, openSetup, startTurn } from './setup';

test('Four in a Row: a player answers, drops a piece, and the computer moves', async ({ page }, info) => {
  test.setTimeout(150_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  // Solo plays the computer (owner, 2026-11-27: no person/computer switch).
  await openSetup(page, '/games/four-in-a-row', /^Solo/);
  await page.getByRole('combobox', { name: 'Computer level' }).selectOption('easy');
  await finishSetup(page);
  for (let turn = 0; turn < 2; turn++) {
    await startTurn(page); // the player's turn card (icon only), then the question
    await answerSolo(page);
    await page.getByRole('button', { name: 'Drop in column 4' }).click();
    if (turn === 1 && info.project.name === 'ipad-landscape') for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/four-drop-${f}.png` }); await page.waitForTimeout(70); }
    await expect(page.getByText(/ is choosing\.\.\.$/)).toHaveCount(0); // no thinking tag in play (owner, 2026-12-05)
    if (turn === 0) {
      // The lightbulb by Settings opens the game's tips; Got it closes them (teacher, 2026-11-24).
      await page.getByRole('button', { name: 'Tips' }).click();
      const tips = page.getByRole('dialog', { name: 'Tips' });
      await expect(tips.getByRole('listitem').first()).toBeVisible();
      await page.waitForTimeout(700);
      await page.screenshot({ path: `test-results/four-tips-${info.project.name}.png` });
      await tips.getByRole('button', { name: 'Got it' }).click();
      await expect(tips).toHaveCount(0);
    }
    // Back to the player: their turn card comes up (no turn bar; the scores glow).
    await expect(page.getByRole('button', { name: 'Tap to start' })).toBeVisible({ timeout: 20000 });
  }
  await expect(page.getByRole('gridcell', { name: /: (?!empty)/ })).toHaveCount(4);
  await page.screenshot({ path: `test-results/four-${info.project.name}.png`, fullPage: true });
  expect(problems).toEqual([]);
});

test('Four in a Row on two devices: the friend joins with the code and moves show on both', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await openSetup(page, '/games/four-in-a-row');
  // "On another device" sits under Share on the way page (2026-11-23).
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('radio', { name: 'Share a join code' }).click();
  await finishSetup(page);
  await expect(page.getByRole('heading', { name: 'Waiting for Your Friend' })).toBeVisible();
  const code = (await page.getByLabel(/^Game code [A-Z]{5}$/).getAttribute('aria-label'))!.slice(-5);
  await page.screenshot({ path: `test-results/four-two-waiting-${info.project.name}.png` });

  const friend = await context.newPage();
  friend.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await friend.goto(`/join/${code}`);
  await friend.getByRole('button', { name: /Play/ }).last().click();
  await expect(friend.getByText(/is playing on their device/)).toBeVisible();

  // Player 1 (this device) answers and drops; the friend sees the piece land.
  await startTurn(page);
  await answerSolo(page);
  await page.getByRole('button', { name: 'Drop in column 3' }).click();
  await expect(friend.getByRole('gridcell', { name: /: (?!empty)/ })).toHaveCount(1);
  await expect(page.getByText(/is playing on their device/)).toBeVisible();
  await expect(friend.getByRole('button', { name: 'Tap to start' })).toBeVisible({ timeout: 15000 });
  await friend.screenshot({ path: `test-results/four-two-friend-${info.project.name}.png` });
  expect(problems).toEqual([]);
});

// No power-ups in Four in a Row (owner, 2026-12-05 power-up chart): no
// power-up cards in setup, none after a right answer, no tray by the scores.
test('Four in a Row has no power-ups: none in setup, none in play', async ({ page }, info) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => { Math.random = () => 0.05; if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/four-in-a-row', /^Solo/);
  await page.getByRole('combobox', { name: 'Computer level' }).selectOption('easy');
  // Every setup page: no power-up switches and no Power-ups heading.
  for (let k = 0; k < 6; k++) {
    await expect(page.getByRole('switch')).toHaveCount(0);
    await expect(page.getByText(/power-?ups?/i)).toHaveCount(0);
    const next = page.getByRole('button', { name: 'Next', exact: true });
    if (!(await next.isVisible())) break;
    await next.click();
  }
  await page.screenshot({ path: `test-results/four-options-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  for (let turn = 0; turn < 2; turn++) {
    await startTurn(page);
    await answerSolo(page);
    // Straight to the drop: no power-up card after the right answer.
    await expect(page.getByRole('button', { name: 'Drop in column 4' })).toBeEnabled();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Power-ups' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Drop in column 4' }).click();
    await expect(page.getByText(/ is choosing\.\.\.$/)).toHaveCount(0); // no thinking tag in play (owner, 2026-12-05)
    await expect(page.getByRole('button', { name: 'Tap to start' })).toBeVisible({ timeout: 20000 });
  }
  await expect(page.getByRole('gridcell', { name: /: (?!empty)/ })).toHaveCount(4);
  expect(problems).toEqual([]);
});
