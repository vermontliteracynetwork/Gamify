import { test, expect } from '@playwright/test';
import { answerSolo, finishSetup, openSetup, tapAway } from './setup';

import { writeFileSync as __w, mkdirSync as __m } from 'fs';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __plays: string[] };
    w.__plays = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) { w.__plays.push((this.currentSrc || this.src).replace(location.origin, '')); return orig.call(this); };
  });
  const reqs: string[] = [];
  (page as unknown as { __reqs: string[] }).__reqs = reqs;
  page.on('request', (r) => { if (r.url().includes('/sounds/')) reqs.push(new URL(r.url()).pathname); });
});
test.afterEach(async ({ page }, info) => {
  let plays: string[] = [];
  try { plays = await page.evaluate(() => (window as unknown as { __plays: string[] }).__plays ?? []); } catch { /* closed */ }
  __m('/tmp/claude-0/s/572011880455/scratchpad/snd/out', { recursive: true });
  __w('/tmp/claude-0/s/572011880455/scratchpad/snd/out/' + info.titlePath.join(' | ').replace(/[^\w.-]+/g, '_').slice(0, 150) + '.json', JSON.stringify({ title: info.title, status: info.status, plays, reqs: (page as unknown as { __reqs: string[] }).__reqs }, null, 1));
});


test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
});

test('Googler: pick a spot, drop blocks, a new row rises, questions come after the drops', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/games/googler');
  await page.screenshot({ path: `test-results/googler-welcome-${info.project.name}.png` });
  await openSetup(page, '/games/googler');
  await finishSetup(page);
  const board = page.getByRole('application', { name: /Googler board/ });
  await expect(board).toBeVisible();
  // The eyes look at the pointer.
  await page.mouse.move(40, 300);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `test-results/googler-start-${info.project.name}.png` });
  // The short laptop window: nothing scrolls or is cut off (teacher, 2026-11-16).
  if (info.project.name === 'laptop') {
    await page.setViewportSize({ width: 1190, height: 540 });
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
    await page.screenshot({ path: 'test-results/googler-short-laptop.png' });
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  // Arrow keys move between the three spots.
  await expect(board).toHaveAttribute('aria-label', /of 3 picked/);
  const before = await board.getAttribute('aria-label');
  await page.keyboard.press('ArrowRight');
  await expect(board).not.toHaveAttribute('aria-label', before!);
  // Four drops, then the question break.
  for (let d = 0; d < 4; d++) {
    // A power-up won on a drop, or a game message, waits for a tap anywhere
    // (owner, 2026-12-04); the drop goes on after it.
    const pop = page.getByRole('dialog').filter({ has: page.locator('.pop-card') });
    for (let k = 0; k < 3 && await pop.count(); k++) await tapAway(page, pop.first());
    await expect(page.getByText(`Drops left before questions: ${4 - d}`)).toBeAttached({ timeout: 10000 });
    await page.keyboard.press('ArrowDown');
    if (d === 0) { await page.waitForTimeout(350); await page.screenshot({ path: `test-results/googler-drop-${info.project.name}.png` }); }
    await page.waitForTimeout(2600);
  }
  await expect(page.getByRole('dialog').first()).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: `test-results/googler-question-${info.project.name}.png` });
  expect(problems).toEqual([]);
});

// The owner's power-up chart (2026-12-05): Googler has Double Star, Wheel,
// Tornado, Shield and Prize Chest. Luck is forced (every roll between 0.2 and
// 0.34: a right answer always brings a power-up, no power-ups hide in the
// rows) and only the one under test is switched on, so it comes to the tray.
const GG_POWERS = ['double', 'spinner', 'tornado', 'shield', 'chest'];
async function heldPowerUp(page: import('@playwright/test').Page, ability: string) {
  await page.addInitScript((off) => {
    const real = Math.random; Math.random = () => 0.2 + real() * 0.14;
    const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
    localStorage.setItem('gamify:settings', JSON.stringify({ ...s, tier: 'plus', 'setup:googler': { drops: 2, perBreak: 1, powerUps: true, powerOff: off } }));
  }, GG_POWERS.filter((a) => a !== ability).map((a) => `classic-${a}`));
  await openSetup(page, '/games/googler', /^Solo/);
  await finishSetup(page);
  // Drop until the questions come; a game message (a row cleared) waits for a tap.
  const pop = page.getByRole('dialog').filter({ has: page.locator('.pop-card') });
  const question = page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first();
  for (let k = 0; k < 30 && !(await question.isVisible()); k++) {
    if (await pop.count()) { await tapAway(page, pop.first()); continue; }
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(900);
  }
  await answerSolo(page);
  // The power-up's "ready next turn" card, then it waits in the tray.
  await page.waitForTimeout(600);
  for (let k = 0; k < 4 && await pop.count(); k++) await tapAway(page, pop.first());
  const tray = page.getByRole('group', { name: 'Power-ups', exact: true });
  await expect(tray.getByRole('button')).toHaveCount(1);
  await tray.getByRole('button').click();
  await page.getByRole('button', { name: 'Use it!' }).click();
}

test('Googler Tornado: every piece on the board swirls and lands somewhere new', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await heldPowerUp(page, 'tornado');
  await expect(page.locator('[data-gg-twister]')).toBeAttached({ timeout: 3000 });
  if (info.project.name === 'laptop') for (let f = 0; f < 5; f++) { await page.screenshot({ path: `test-results/googler-tornado-${f}.png` }); await page.waitForTimeout(180); }
  await expect(page.locator('[data-gg-twister]')).toHaveCount(0, { timeout: 4000 });
  await expect(page.getByRole('application', { name: /Googler board/ })).toHaveAttribute('aria-label', /of 3 picked/);
  expect(problems).toEqual([]);
});

test('Googler Shield: the next new row can\'t push up', async ({ page }, info) => {
  test.setTimeout(90_000);
  await heldPowerUp(page, 'shield');
  const on = page.getByRole('group', { name: 'Power-ups that are on' });
  await expect(on.getByLabel(/Shield: the next new row/)).toBeVisible();
  await page.screenshot({ path: `test-results/googler-shield-on-${info.project.name}.png` });
  // Watch for the Shield slamming down over the bottom row on the next drop.
  await page.evaluate(() => { const w = window as unknown as { sawShield: boolean }; w.sawShield = false; new MutationObserver(() => { if (document.querySelector('[data-gg-shield]')) w.sawShield = true; }).observe(document.body, { childList: true, subtree: true }); });
  const pop = page.getByRole('dialog').filter({ has: page.locator('.pop-card') });
  for (let k = 0; k < 4 && await pop.count(); k++) await tapAway(page, pop.first());
  await page.keyboard.press('ArrowDown');
  // A row cleared on this drop says so too; its message waits for a tap.
  await expect.poll(async () => { if (await pop.count()) await page.mouse.click(6, page.viewportSize()!.height - 6); return page.evaluate(() => (window as unknown as { sawShield: boolean }).sawShield); }, { timeout: 10000 }).toBe(true);
  await page.screenshot({ path: `test-results/googler-shield-block-${info.project.name}.png` });
  await expect(on).toHaveCount(0, { timeout: 6000 });
});

test('Googler Double Star: your next rows earn double XP', async ({ page }) => {
  test.setTimeout(90_000);
  await heldPowerUp(page, 'double');
  await expect(page.getByRole('group', { name: 'Power-ups that are on' }).getByLabel('Your next rows earn double XP')).toBeVisible();
});

test('Googler Wheel: spins over the power-ups, then plays the one it lands on', async ({ page }, info) => {
  test.setTimeout(90_000);
  await heldPowerUp(page, 'spinner');
  const wheel = page.getByRole('dialog', { name: 'Wheel' }).filter({ hasText: /Spinning|You get/ });
  await expect(wheel).toBeVisible();
  if (info.project.name === 'laptop') for (let f = 0; f < 5; f++) { await page.screenshot({ path: `test-results/googler-wheel-${f}.png` }); await page.waitForTimeout(700); }
  await expect(wheel.getByText(/^You get (Double Star|Tornado|Shield)!$/)).toBeVisible({ timeout: 6000 });
  await page.screenshot({ path: `test-results/googler-wheel-landed-${info.project.name}.png` });
  await tapAway(page, wheel);
});

test('Googler Prize Chest: choose 1 of 3 power-ups, then it plays', async ({ page }, info) => {
  test.setTimeout(90_000);
  await heldPowerUp(page, 'chest');
  const chest = page.getByRole('dialog', { name: 'Prize Chest' });
  await expect(chest.getByRole('button')).toHaveCount(3);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `test-results/googler-chest-${info.project.name}.png` });
  await chest.getByRole('button', { name: 'Shield' }).click();
  await expect(chest).toBeHidden();
  await expect(page.getByRole('group', { name: 'Power-ups that are on' }).getByLabel(/Shield: the next new row/)).toBeVisible();
});
