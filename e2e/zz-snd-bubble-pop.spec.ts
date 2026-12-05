import { test, expect } from '@playwright/test';
import { answerSolo, finishSetup, openSetup, noPowerUps, showSetting, tapAway } from './setup';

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

test('Bubble Pop: a right answer loads bubbles; aim, shoot, and the bubble lands', async ({ page }, info) => {
  test.setTimeout(60_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/bubble-pop');
  await finishSetup(page);
  await answerSolo(page);
  // No Shoot button (teacher, 2026-11-16): a click on the board shoots.
  await expect(page.getByRole('img', { name: '3 bubbles left' })).toBeVisible({ timeout: 8000 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight - (document.getElementById('teacher-footer')?.getBoundingClientRect().height ?? 0))).toBeLessThanOrEqual(1);
  await page.keyboard.press('ArrowLeft');
  await page.screenshot({ path: `test-results/bubble-aim-${info.project.name}.png` });
  // Tap on the board to aim there and shoot.
  const board = page.getByRole('img', { name: /^Bubble board/ });
  const box = (await board.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.3);
  if (info.project.name === 'ipad-portrait') for (let f = 0; f < 5; f++) { await page.screenshot({ path: `test-results/bubble-frame-${f}.png` }); await page.waitForTimeout(90); }
  await expect(page.getByRole('img', { name: '2 bubbles left' })).toBeVisible({ timeout: 5000 });
  await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await expect(page.getByRole('img', { name: '1 bubble left' })).toBeVisible({ timeout: 5000 });
  await page.screenshot({ path: `test-results/bubble-shot-${info.project.name}.png` });
  expect(problems).toEqual([]);
});

// The power-up chart (owner, 2026-12-05): Bubble Pop has exactly Tornado,
// which mixes up all the bubbles on the board. Luck is forced low only while
// the answer goes in, so the Tornado comes; the board is made with real luck.
test('Bubble Pop: a right answer can bring the Tornado, and it mixes the bubbles', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    const real = Math.random;
    Math.random = () => ((window as unknown as { lowLuck?: boolean }).lowLuck ? 0.05 : real());
    localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus', 'setup:bubble-pop': { powerUps: true, powerOff: [] } }));
  });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/bubble-pop');
  const cards = page.getByRole('switch');
  await showSetting(page, cards.first());
  await expect(cards).toHaveCount(1);
  await page.screenshot({ path: `test-results/bp-powerups-setup-${info.project.name}.png` });
  await finishSetup(page);
  await page.evaluate(() => { (window as unknown as { lowLuck?: boolean }).lowLuck = true; });
  await answerSolo(page);
  const card = page.getByRole('dialog').filter({ hasText: 'Tornado' });
  await expect(card).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => { (window as unknown as { lowLuck?: boolean }).lowLuck = false; });
  await tapAway(page, card);
  const tray = page.getByRole('group', { name: 'Power-ups' });
  await tray.getByRole('button', { name: /Tornado/ }).click();
  await page.getByRole('button', { name: 'Use it!' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Tornado! The bubbles are all mixed up.' })).toBeVisible();
  // Frames of the twister sweeping over while the bubbles swirl to new places.
  for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/bp-tornado-${info.project.name}-${f}.png` }); await page.waitForTimeout(180); }
  await expect(page.locator('[data-tornado]')).toHaveCount(0, { timeout: 4000 });
  // Play goes on after the mix: a tap on the board still shoots.
  await expect(page.getByRole('img', { name: '3 bubbles left' })).toBeVisible();
  const box = (await page.getByRole('img', { name: /^Bubble board/ }).boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.3);
  await expect(page.getByRole('img', { name: '2 bubbles left' })).toBeVisible({ timeout: 5000 });
  expect(problems).toEqual([]);
});

// Last, so a test's own settings (like the plan) are written first.
test.beforeEach(async ({ page }) => { await noPowerUps(page, 'bubble-pop'); });
