import { test, expect, type Page } from '@playwright/test';
import { answerSolo, finishSetup, openSetup, startTurn, tapAway } from '../setup';
const SHOTS = '/tmp/claude-0/s/572011880455/scratchpad/bw/shots';
const RESULT = /^(Strike!|Spare!|Gutter ball!|Split!|So close!|Double!.*|Turkey!.*|\d+ pins?!)$/;
const prep = (page: Page, on: string[]) => page.addInitScript((on) => {
  Math.random = () => 0.05;
  const all = ['classic-double', 'classic-spinner', 'classic-shield', 'classic-lightning', 'classic-potion'];
  localStorage.setItem('gamify:teacher-session', JSON.stringify({ name: 'T', at: '2026-10-24T00:00:00.000Z' }));
  localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro', 'welcome-seen': true, 'setup:bowling': { powerUps: true, who: 'solo', powerOff: all.filter((id) => !on.includes(id)) } }));
}, on);
async function frame(page: Page) {
  const lane = page.getByRole('button', { name: 'Tap the lane to throw' });
  const b = (await lane.boundingBox())!;
  await lane.click({ position: { x: b.width * 0.55, y: b.height * 0.6 } });
  await tapAway(page, page.getByRole('dialog', { name: RESULT }));
  await startTurn(page); await answerSolo(page);
}
async function shot(page: Page, name: string, n = 1, gap = 250) {
  for (let i = 0; i < n; i++) { await page.screenshot({ path: `${SHOTS}/${name}-${test.info().project.name}${n > 1 ? '-' + i : ''}.png` }); if (n > 1) await page.waitForTimeout(gap); }
}
function watch(page: Page) { const errs: string[] = []; page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/React Router Future/.test(m.text()))) errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(e.message)); return errs; }

test('lightning', async ({ page }) => {
  test.setTimeout(120_000);
  const errs = watch(page);
  await prep(page, ['classic-lightning']);
  await openSetup(page, '/games/bowling', /^Solo/); await finishSetup(page); await startTurn(page); await answerSolo(page);
  await frame(page);
  const zap = page.getByRole('dialog', { name: 'Lightning' });
  await expect(zap).toBeVisible();
  await shot(page, 'lightning', 4, 200);
  await tapAway(page, zap);
  await shot(page, 'lightning-after');
  console.log('ERRS', JSON.stringify(errs));
});
test('wheel', async ({ page }) => {
  test.setTimeout(120_000);
  const errs = watch(page);
  await prep(page, ['classic-double', 'classic-spinner', 'classic-shield', 'classic-lightning']);
  await openSetup(page, '/games/bowling', /^Solo/); await finishSetup(page); await startTurn(page); await answerSolo(page);
  await tapAway(page, page.getByRole('dialog', { name: /./ }).last());
  await frame(page);
  for (let n = 0; n < 3 && await page.getByRole('dialog').count(); n++) await tapAway(page, page.getByRole('dialog').last());
  await shot(page, 'tray');
  await page.getByRole('group', { name: 'Power-ups' }).getByRole('button', { name: /Wheel/ }).click();
  await page.getByRole('button', { name: 'Use it' }).click();
  await page.waitForTimeout(400);
  await shot(page, 'wheel', 8, 450);
  const wheel = page.getByRole('dialog', { name: 'Wheel' }).filter({ hasText: /You get/ });
  await expect(wheel).toBeVisible({ timeout: 8000 });
  await tapAway(page, wheel);
  for (let n = 0; n < 3 && await page.getByRole('dialog').count(); n++) await tapAway(page, page.getByRole('dialog').last());
  await shot(page, 'wheel-after');
  console.log('ERRS', JSON.stringify(errs));
});
test('potion', async ({ page }) => {
  test.setTimeout(120_000);
  const errs = watch(page);
  await prep(page, ['classic-potion']);
  await openSetup(page, '/games/bowling', /^Solo/); await finishSetup(page); await startTurn(page); await answerSolo(page);
  await tapAway(page, page.getByRole('dialog', { name: 'Potion' }));
  await frame(page);
  await tapAway(page, page.getByRole('dialog', { name: 'Potion' }));
  await page.getByRole('group', { name: 'Power-ups' }).getByRole('button', { name: /Potion/ }).click();
  await page.getByRole('button', { name: 'Use it' }).click();
  await page.waitForTimeout(300);
  await shot(page, 'potion', 5, 300);
  await tapAway(page, page.getByRole('dialog', { name: 'Potion' }).filter({ hasText: 'Two power-ups' }));
  await shot(page, 'armed');
  // Throw at the far edge: the Shield's bumpers keep it out of the gutter.
  const lane = page.getByRole('button', { name: 'Tap the lane to throw' });
  const b = (await lane.boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.98, b.y + b.height * 0.7);
  await lane.click({ position: { x: b.width * 0.98, y: b.height * 0.7 } });
  await shot(page, 'bumper-roll', 6, 160);
  const r = page.getByRole('dialog', { name: RESULT });
  await expect(r).toBeVisible({ timeout: 9000 });
  console.log('RESULT', await r.getAttribute('aria-label'));
  console.log('ERRS', JSON.stringify(errs));
});
