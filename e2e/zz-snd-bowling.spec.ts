import { test, expect } from '@playwright/test';
import { answerShare, answerSolo, finishSetup, openSetup, noPowerUps, startTurn, tapAway } from './setup';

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

test('Bowling: a right answer earns a roll; point to aim, tap to throw, and the pins scatter', async ({ page }, info) => {
  test.setTimeout(60_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await openSetup(page, '/games/bowling');
  await finishSetup(page);
  await answerShare(page, true);
  // Aim follows the pointer over the lane; one tap throws (teacher, 2026-11-13: no meters).
  const lane = page.getByRole('button', { name: 'Tap the lane to throw' });
  await expect(lane).toBeVisible({ timeout: 8000 });
  const box = (await lane.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6);
  await page.screenshot({ path: `test-results/bowling-aim-${info.project.name}.png` });
  await lane.click({ position: { x: box.width * 0.6, y: box.height * 0.6 } });
  if (info.project.name === 'ipad-portrait') for (let f = 0; f < 12; f++) { await page.screenshot({ path: `test-results/bowling-frame-${f}.png` }); await page.waitForTimeout(160); }
  // The result is THE game message: the word only, never a "+10" (owner,
  // 2026-12-04), and it waits for a tap anywhere (no OK or Continue button).
  const result = page.getByRole('dialog', { name: /^(Strike!|Spare!|Gutter ball!|Split!|So close!|Double!.*|Turkey!.*|\d+ pins?!)$/ });
  await expect(result).toBeVisible({ timeout: 9000 });
  await page.screenshot({ path: `test-results/bowling-result-${info.project.name}.png` });
  await tapAway(page, result);
  // Then the next frame (one roll each, owner 2026-12-05): a new question.
  await startTurn(page);
  await expect(page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first()).toBeVisible({ timeout: 6000 });
  expect(problems).toEqual([]);
});

// Last, so a test's own settings (like the plan) are written first.
test.beforeEach(async ({ page }) => { await noPowerUps(page, 'bowling'); });

test('Bowling with calm motion: sliders aim and spin, then Throw', async ({ page }) => {
  test.setTimeout(60_000);
  // Still motion (Settings) swaps the swinging aim for sliders.
  await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}'); localStorage.setItem('gamify:settings', JSON.stringify({ ...s, 'motion-reviewed': true, 'player-settings': { ...(s['player-settings'] ?? {}), motion: 'still', calm: true } })); });
  await openSetup(page, '/games/bowling');
  await finishSetup(page);
  await answerShare(page, true);
  await expect(page.getByLabel('Aim')).toBeVisible();
  await expect(page.getByLabel('Spin')).toBeVisible();
  await page.getByRole('button', { name: 'Throw', exact: true }).click();
  await expect(page.getByRole('dialog', { name: /^(Strike!|Spare!|Gutter ball!|Split!|So close!|Double!.*|Turkey!.*|\d+ pins?!)$/ })).toBeVisible({ timeout: 9000 });
});

// The power-up chart (owner, 2026-12-05). Only the named power-ups are left on
// and every roll is low, so a right answer brings one for sure.
const only = (page: import('@playwright/test').Page, on: string[]) => page.addInitScript((on) => {
  Math.random = () => 0.05;
  const all = ['classic-double', 'classic-spinner', 'classic-shield', 'classic-lightning', 'classic-potion'];
  const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
  localStorage.setItem('gamify:settings', JSON.stringify({ ...s, 'setup:bowling': { ...(s['setup:bowling'] ?? {}), powerUps: true, powerOff: all.filter((id) => !on.includes(id)) } }));
}, on);
const RESULT = /^(Strike!|Spare!|Gutter ball!|Split!|So close!|Double!.*|Turkey!.*|\d+ pins?!)$/;
async function useHeld(page: import('@playwright/test').Page, name: string) {
  await page.getByRole('group', { name: 'Power-ups' }).getByRole('button', { name: new RegExp(name) }).click();
  await page.getByRole('button', { name: 'Use it' }).click();
}

test('Bowling Solo: the Wheel spins over Bowling power-ups, then you play the one it lands on', async ({ page }, info) => {
  test.setTimeout(60_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await only(page, ['classic-double', 'classic-spinner', 'classic-shield']);
  await openSetup(page, '/games/bowling', /^Solo/);
  await finishSetup(page);
  await startTurn(page);
  await answerSolo(page);
  await tapAway(page, page.getByRole('dialog', { name: 'Wheel' }));
  // Held for the next turn (one roll each frame): roll, then the next question.
  const lane = page.getByRole('button', { name: 'Tap the lane to throw' });
  await lane.click();
  await tapAway(page, page.getByRole('dialog', { name: RESULT }));
  await startTurn(page);
  await answerSolo(page);
  await tapAway(page, page.getByRole('dialog', { name: /^(Double Star|Shield)$/ }));
  await useHeld(page, 'Wheel');
  const wheel = page.getByRole('dialog', { name: 'Wheel' }).filter({ hasText: /Spinning|You get/ });
  await expect(wheel).toBeVisible();
  if (info.project.name === 'ipad-landscape') for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/bowling-wheel-${f}.png` }); await page.waitForTimeout(500); }
  await expect(wheel.getByText(/^You get (Double Star|Shield)!$/)).toBeVisible({ timeout: 8000 });
  await tapAway(page, wheel);
  // What it gave is armed for this roll (a chip over the ball).
  await expect(page.getByText(/^(Double Star|Shield)$/).first()).toBeVisible();
  expect(problems).toEqual([]);
});

test('Bowling Solo: the Potion plays Double Star and Shield at once', async ({ page }, info) => {
  test.setTimeout(60_000);
  await only(page, ['classic-potion']);
  await openSetup(page, '/games/bowling', /^Solo/);
  await finishSetup(page);
  await startTurn(page);
  await answerSolo(page);
  await tapAway(page, page.getByRole('dialog', { name: 'Potion' }));
  await page.getByRole('button', { name: 'Tap the lane to throw' }).click();
  await tapAway(page, page.getByRole('dialog', { name: RESULT }));
  await startTurn(page);
  await answerSolo(page);
  // Another Potion comes (only Potions are on): it waits for the next turn.
  await tapAway(page, page.getByRole('dialog', { name: 'Potion' }));
  await useHeld(page, 'Potion');
  const potion = page.getByRole('dialog', { name: 'Potion' }).filter({ hasText: 'Two power-ups at once!' });
  await expect(potion.getByText('Double Star')).toBeVisible();
  await expect(potion.getByText('Shield')).toBeVisible();
  await page.screenshot({ path: `test-results/bowling-potion-${info.project.name}.png` });
  await tapAway(page, potion);
  await expect(page.getByText('Double Star', { exact: true })).toBeVisible();
  await expect(page.getByText('Shield', { exact: true })).toBeVisible();
  await page.screenshot({ path: `test-results/bowling-armed-${info.project.name}.png` });
});

test('Bowling Solo: Lightning never comes at 0 XP, then takes XP right away', async ({ page }, info) => {
  test.setTimeout(60_000);
  await only(page, ['classic-lightning']);
  await openSetup(page, '/games/bowling', /^Solo/);
  await finishSetup(page);
  await startTurn(page);
  await answerSolo(page);
  // At 0 XP there is nothing to take, so no power-up comes.
  const lane = page.getByRole('button', { name: 'Tap the lane to throw' });
  await expect(lane).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole('dialog', { name: 'Lightning' })).toHaveCount(0);
  const box = (await lane.boundingBox())!;
  await lane.click({ position: { x: box.width * 0.55, y: box.height * 0.6 } });
  const result = page.getByRole('dialog', { name: RESULT });
  await expect(result).toBeVisible({ timeout: 9000 });
  const said = (await result.getAttribute('aria-label')) ?? '';
  const xp = /Strike|Double|Turkey/.test(said) ? 20 : Number(said.match(/\d+/)?.[0] ?? 0);
  await tapAway(page, result);
  await startTurn(page);
  await answerSolo(page);
  test.skip(xp < 5, 'the roll scored under 5 XP');
  const zap = page.getByRole('dialog', { name: 'Lightning' });
  await expect(zap.getByText(/^Zap! You lose 5 XP\.$/)).toBeVisible();
  await page.screenshot({ path: `test-results/bowling-lightning-${info.project.name}.png` });
  await tapAway(page, zap);
});

test('SND bowling double via tray', async ({ page }) => {
  test.setTimeout(60_000);
  await only(page, ['classic-double']);
  await openSetup(page, '/games/bowling', /^Solo/);
  await finishSetup(page);
  await startTurn(page);
  await answerSolo(page);
  await tapAway(page, page.getByRole('dialog', { name: 'Double Star' }));
  await page.getByRole('button', { name: 'Tap the lane to throw' }).click();
  await tapAway(page, page.getByRole('dialog', { name: RESULT }));
  await startTurn(page);
  await answerSolo(page);
  const again = page.getByRole('dialog', { name: 'Double Star' });
  if (await again.waitFor({ timeout: 2500 }).then(() => true, () => false)) await tapAway(page, again);
  console.log('SND earn-only plays', await page.evaluate(() => (window as unknown as { __plays: string[] }).__plays.filter((x) => x.includes('/board/')).length));
  await useHeld(page, 'Double Star');
  await page.waitForTimeout(800);
});
