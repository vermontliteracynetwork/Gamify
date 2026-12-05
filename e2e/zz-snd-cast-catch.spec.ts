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


test('Cast and Catch: cast, answer while the bobber floats, reel in a fish', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/cast-catch');
  await finishSetup(page);
  await expect(page.getByLabel(/seconds left/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight - (document.getElementById('teacher-footer')?.getBoundingClientRect().height ?? 0))).toBeLessThanOrEqual(1);
  // Tap Cast and the line flies out: no power meter (teacher, 2026-11-13).
  await page.getByRole('button', { name: 'Cast', exact: true }).click({ force: true });
  await expect(page.getByRole('meter')).toHaveCount(0);
  if (info.project.name === 'ipad-portrait') for (let f = 0; f < 5; f++) { await page.screenshot({ path: `test-results/cast-frame-${f}.png` }); await page.waitForTimeout(140); }
  await answerSolo(page);
  // Frame check: a fish shadow swims to the bobber; reeling pulls it in.
  if (info.project.name === 'ipad-landscape') for (let f = 0; f < 4; f++) { await page.screenshot({ path: `test-results/cast-swim-${f}.png` }); await page.waitForTimeout(350); }
  await page.getByRole('button', { name: 'Reel it in!' }).click({ timeout: 8000 });
  // The Wheel can come up on the line: it spins, then its catch comes up.
  const wheel = page.getByRole('dialog', { name: 'Wheel' });
  if (await wheel.waitFor({ timeout: 1500 }).then(() => true, () => false)) { await expect(wheel.getByText(/^You get .+!$/)).toBeVisible({ timeout: 8000 }); await tapAway(page, wheel); }
  if (info.project.name === 'ipad-landscape') for (let f = 0; f < 3; f++) { await page.screenshot({ path: `test-results/cast-reel-${f}.png` }); await page.waitForTimeout(250); }
  // A fish, or one of the Classic power-ups (a boot, a rainbow fish...).
  // The catch card stays until it is closed (teacher, 2026-11-13).
  const caught = page.getByRole('dialog').filter({ hasText: / cm |You reeled in/ });
  await expect(caught).toBeVisible();
  await page.screenshot({ path: `test-results/cast-caught-${info.project.name}.png` });
  await page.waitForTimeout(3200);
  await expect(caught).toBeVisible();
  await caught.getByRole('button', { name: 'Close' }).click();
  await expect(caught).toBeHidden();
  await expect(page.getByLabel('1 fish caught')).toBeVisible();
  expect(problems).toEqual([]);
});

// The owner's power-up chart (2026-12-05): Cast and Catch has Double Star,
// Wheel and a 60-second Shield, plus its own catches (Rainbow Fish, Old Boot,
// Message in a Bottle). Luck is forced and only the catch under test is on.
const CC_ITEMS = ['classic-double', 'classic-spinner', 'classic-shield', 'classic-rainbow-fish', 'classic-boot', 'classic-bottle'];
async function reelCatch(page: import('@playwright/test').Page, id: string) {
  await page.addInitScript((off) => {
    const real = Math.random; Math.random = () => real() * 0.09;
    const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
    localStorage.setItem('gamify:settings', JSON.stringify({ ...s, 'setup:cast-catch': { minutes: 8, endBy: 'time', powerUps: true, powerOff: off } }));
  }, CC_ITEMS.filter((x) => x !== id));
  await openSetup(page, '/games/cast-catch', /^Solo/);
  await finishSetup(page);
  await page.getByRole('button', { name: 'Cast', exact: true }).click({ force: true });
  await answerSolo(page);
  await page.getByRole('button', { name: 'Reel it in!' }).click({ timeout: 8000 });
}

test('Cast and Catch Shield: 60 seconds when nothing can take your XP, with a countdown', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await reelCatch(page, 'classic-shield');
  const card = page.getByRole('dialog', { name: 'Shield' });
  await expect(card.getByText('Shield on! For 60 seconds nothing can take your XP.')).toBeVisible();
  await card.getByRole('button', { name: 'Close' }).click();
  const timer = page.getByRole('timer', { name: /^Shield: \d+ seconds left$/ });
  await expect(timer).toBeVisible();
  const first = Number((await timer.innerText()).trim());
  expect(first).toBeLessThanOrEqual(60);
  await page.waitForTimeout(2100);
  expect(Number((await timer.innerText()).trim())).toBeLessThan(first);
  await page.screenshot({ path: `test-results/cast-shield-${info.project.name}.png` });
  expect(problems).toEqual([]);
});

test('Cast and Catch Wheel: spins over the catches, then you reel in the one it lands on', async ({ page }, info) => {
  test.setTimeout(90_000);
  await reelCatch(page, 'classic-spinner');
  const wheel = page.getByRole('dialog', { name: 'Wheel' });
  await expect(wheel).toBeVisible();
  if (info.project.name === 'laptop') for (let f = 0; f < 5; f++) { await page.screenshot({ path: `test-results/cast-wheel-${f}.png` }); await page.waitForTimeout(700); }
  await expect(wheel.getByText(/^You get .+!$/)).toBeVisible({ timeout: 6000 });
  await tapAway(page, wheel);
  const caught = page.getByRole('dialog').filter({ hasText: /You reeled in/ });
  await expect(caught).toBeVisible();
  await expect(caught).toHaveAccessibleName(/^(Double Star|Shield|Rainbow Fish|Old Boot|Message in a Bottle)$/);
  await page.screenshot({ path: `test-results/cast-wheel-caught-${info.project.name}.png` });
});

test('SND cast double', async ({ page }) => {
  test.setTimeout(60_000);
  await reelCatch(page, 'classic-double');
  await expect(page.getByRole('dialog').filter({ hasText: /Double Star/ }).first()).toBeVisible({ timeout: 8000 });
  await page.waitForTimeout(800);
});
