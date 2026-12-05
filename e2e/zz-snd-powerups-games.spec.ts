import { test, expect } from '@playwright/test';
import { answerSolo, finishSetup, openSetup, showSetting, startTurn, tapAway } from './setup';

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


// With luck forced on (every roll low), a right answer brings a power-up
// and it pops up with its picture, name and what it does, until closed.
// Pinball is not here: since 2026-11-13 its power-ups come from stars the
// ball collects, not from a right answer.
for (const g of [
  { id: 'lunch-rush', first: 'Extra Plate', name: /(Extra Plate|Tip Jar|Double Star)/ },
  // Bowling's chart power-ups (owner, 2026-12-05); Lightning never comes at 0 XP.
  { id: 'bowling', first: 'Double Star', name: /^(Double Star|Wheel|Shield|Potion)$/ },
]) {
  test(`${g.id}: a right answer can bring a power-up`, async ({ page }, info) => {
    await page.addInitScript(() => { Math.random = () => 0.05; if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    await openSetup(page, `/games/${g.id}`, /^Solo/);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    // Each power-up has its own switch (teacher, 2026-11-01); the first starts on.
    const first = page.getByRole('switch', { name: new RegExp(`^${g.first}`) });
    await showSetting(page, first);
    await expect(first).toHaveAttribute('aria-checked', 'true');
    await finishSetup(page);
    await startTurn(page);
    // The answer waits for Continue before the game goes on (owner, 2026-12-04).
    await answerSolo(page);
    // The power-up card stays until it is tapped, anywhere, with no X or OK
    // (owner, 2026-12-04), as a dialog named for the power-up.
    const card = page.getByRole('dialog', { name: g.name });
    await expect(card).toBeVisible({ timeout: 8000 });
    await page.screenshot({ path: `test-results/powerup-${g.id}-${info.project.name}.png` });
    await tapAway(page, card);
    expect(problems).toEqual([]);
  });
}
