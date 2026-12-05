import { test, expect } from '@playwright/test';
import { CPU_NAMES } from '../src/engine/cpuNames';
import { answerShare, finishSetup, openSetup, showSetting } from './setup';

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
  await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}'); localStorage.setItem('gamify:settings', JSON.stringify({ ...s, tier: 'pro' })); });
});

// Board Game (teacher redesign, 2026-11-08): a flat classic board of squares.
test('Board Game: a right answer earns a roll, the die tumbles, the round piece hops square by square, and nothing scrolls', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/board-game');
  await finishSetup(page);
  const board = page.getByRole('img', { name: 'A game board of 40 squares from Start to Finish' });
  await expect(board).toBeVisible();
  await page.screenshot({ path: `test-results/castle-quest-board-${info.project.name}.png` });
  await answerShare(page, true);
  const rollBtn = page.getByRole('button', { name: /^Roll/ }).first();
  await expect(rollBtn).toBeVisible({ timeout: 8000 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight - (document.getElementById('teacher-footer')?.getBoundingClientRect().height ?? 0))).toBeLessThanOrEqual(1);
  await page.screenshot({ path: `test-results/castle-quest-roll-${info.project.name}.png` });
  await rollBtn.click({ force: true }); // it bobs, so it is never 'stable'
  if (info.project.name === 'ipad-landscape') for (let f = 0; f < 14; f++) { await page.screenshot({ path: `test-results/castle-quest-hop-${f}.png` }); await page.waitForTimeout(170); }
  await expect(page.getByRole('img', { name: /^The die shows [1-6]$/ }).first()).toBeVisible();
  // The die waits big until it is tapped, so the student can count (teacher, 2026-11-13).
  const landed = page.getByRole('button', { name: /^The die shows [1-6]$/ }).first();
  await expect(landed).toBeEnabled({ timeout: 6000 });
  await page.screenshot({ path: `test-results/castle-quest-die-${info.project.name}.png` });
  await landed.click({ force: true });
  await expect(landed).toBeHidden({ timeout: 4000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `test-results/castle-quest-moved-${info.project.name}.png` });
  expect(problems).toEqual([]);
});

test('Board Game Versus: one player against the computer', async ({ page }) => {
  test.setTimeout(60_000);
  await openSetup(page, '/games/board-game', /^Solo/);
  for (;;) {
    if (await page.getByRole('heading', { name: /Players/ }).isVisible()) break;
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  // Solo (Versus) already makes player 2 the computer (2026-11-23).
  await expect(page.getByRole('combobox', { name: 'Computer level' })).toBeVisible();
  // Power-ups come last, then Play (Universal views 6, 7).
  await finishSetup(page);
  await expect(page.getByRole('img', { name: /^A game board of \d+ squares/ })).toBeVisible();
  await expect(page.getByLabel(new RegExp(`^(${CPU_NAMES.join('|')}) on the board`)).first()).toBeAttached();
});

test('Board Game short board: fewer squares', async ({ page }, info) => {
  test.setTimeout(60_000);
  await openSetup(page, '/games/board-game');
  await showSetting(page, page.getByRole('radio', { name: /^Short( About|$)/ }));
  await page.getByRole('radio', { name: /^Short( About|$)/ }).click();
  await finishSetup(page);
  await expect(page.getByRole('img', { name: 'A game board of 28 squares from Start to Finish' })).toBeVisible();
  await page.screenshot({ path: `test-results/castle-quest-short-${info.project.name}.png` });
});

// XP and the chart's power-ups (owner, 2026-12-05). A test-only key hides one
// power-up under every square (src/games/castle-quest/CastleQuest.tsx devPowers).
async function rollAndTap(page: import('@playwright/test').Page) {
  const rollBtn = page.getByRole('button', { name: /^Roll/ }).first();
  await expect(rollBtn).toBeEnabled({ timeout: 8000 });
  await rollBtn.click({ force: true });
  const landed = page.getByRole('button', { name: /^The die shows [1-6]$/ }).first();
  await expect(landed).toBeEnabled({ timeout: 8000 });
  await landed.click({ force: true });
}

test('Board Game XP: a right answer earns XP on the score row, and the Shield is kept with a small shield on the row', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.addInitScript(() => localStorage.setItem('dev:board-power', 'shield'));
  await openSetup(page, '/games/board-game');
  await finishSetup(page);
  const rows = page.getByRole('complementary', { name: 'Scores' });
  await expect(rows.getByLabel('0 points').first()).toBeAttached();
  await answerShare(page, true);
  await expect(rows.getByLabel('100 points')).toHaveCount(1);
  await rollAndTap(page);
  const card = page.getByRole('dialog', { name: 'Shield' });
  await expect(card).toBeVisible({ timeout: 10_000 });
  await page.screenshot({ path: `test-results/castle-quest-shield-${info.project.name}.png` });
  await page.waitForTimeout(600);
  await card.getByRole('button', { name: 'Continue', exact: true }).dispatchEvent('click');
  await expect(rows.getByRole('img', { name: 'Shielded' })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(1);
  expect(problems).toEqual([]);
});

test('Board Game Bag O\' Gems: shared evenly in Share, never in Solo', async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => localStorage.setItem('dev:board-power', 'gems'));
  await openSetup(page, '/games/board-game');
  await finishSetup(page);
  await answerShare(page, true);
  await rollAndTap(page);
  const card = page.getByRole('dialog', { name: "Bag O' Gems" });
  await expect(card).toBeVisible({ timeout: 10_000 });
  const each = Number((await card.getByText(/^Everyone gets \d+ XP!$/).innerText()).match(/\d+/)![0]);
  const rows = page.getByRole('complementary', { name: 'Scores' });
  // Each player gets the same share; the one who answered keeps the 100 too.
  await expect(rows.getByLabel(`${each} points`)).toHaveCount(1);
  await expect(rows.getByLabel(`${each + 100} points`)).toHaveCount(1);

  // Solo against the computer: the Bag O' Gems is never dealt.
  await openSetup(page, '/games/board-game', /^Solo/);
  await finishSetup(page);
  await answerShare(page, true);
  await rollAndTap(page);
  await page.waitForTimeout(2500);
  await expect(page.getByRole('dialog', { name: "Bag O' Gems" })).toHaveCount(0);
});

for (const ab of ['double', 'dice', 'spinner', 'gems', 'freeze', 'tornado', 'shield', 'lightning', 'potion', 'chest']) {
  test(`SND board ${ab}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript((a) => localStorage.setItem('dev:board-power', a), ab);
    await openSetup(page, '/games/board-game');
    await finishSetup(page);
    await answerShare(page, true);
    await rollAndTap(page);
    const end = Date.now() + 14_000;
    while (Date.now() < end) {
      const chest = page.getByRole('dialog', { name: 'Prize Chest' }).getByRole('button');
      if (await chest.count() && await chest.first().isEnabled().catch(() => false)) { await chest.first().click().catch(() => undefined); continue; }
      const go = page.getByRole('button', { name: 'Continue', exact: true });
      if (await go.count()) { await page.waitForTimeout(700); await go.last().dispatchEvent('click').catch(() => undefined); continue; }
      if (await page.getByRole('button', { name: 'Tap to start' }).isVisible().catch(() => false)) break;
      await page.waitForTimeout(250);
    }
    if (ab === 'double' || ab === 'dice') {
      const before = await page.evaluate(() => (window as unknown as { __plays: string[] }).__plays.length);
      console.log('SND earn-only plays', ab, before);
      await answerShare(page, false);
      await answerShare(page, true);
      await page.getByRole('group', { name: 'Power-ups' }).getByRole('button').first().click();
      await page.getByRole('button', { name: 'Use it' }).click();
      await page.waitForTimeout(800);
    }
  });
}
