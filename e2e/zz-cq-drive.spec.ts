import { test, expect, type Page } from '@playwright/test';
import { answerShare, openSetup } from './setup';

const OUT = '/tmp/claude-0/s/572011880455/scratchpad/shots/cq';
const SIZES = { 'ipad-portrait': [820, 1180], 'ipad-landscape': [1180, 820], laptop: [1440, 900], short: [1190, 540] } as const;

async function setupShare(page: Page, teams: number, power: string) {
  await page.addInitScript((pw) => {
    localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro', 'welcome-seen': true }));
    localStorage.setItem('dev:board-power', pw);
  }, power);
  await openSetup(page, '/games/board-game');
  for (;;) {
    if (await page.getByTestId('add-team').isVisible()) break;
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  for (;;) {
    const n = await page.getByRole('button', { name: /^Remove / }).count();
    if (n >= teams) break;
    await page.getByTestId('add-team').click();
  }
  while (await page.getByRole('button', { name: /^Remove / }).count() > teams) await page.getByRole('button', { name: /^Remove / }).last().click();
  for (;;) {
    const next = page.getByRole('button', { name: 'Next', exact: true });
    if (!(await next.isVisible())) break;
    await next.click();
  }
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('img', { name: /^A game board of/ })).toBeVisible();
}
const noScroll = (page: Page) => page.evaluate(() => [document.documentElement.scrollHeight - window.innerHeight, document.documentElement.scrollWidth - window.innerWidth]);
async function goOn(page: Page) {
  const b = page.getByRole('button', { name: 'Continue', exact: true }).last();
  await b.waitFor({ state: 'attached', timeout: 12000 });
  await page.waitForTimeout(600);
  await b.dispatchEvent('click');
  await page.waitForTimeout(400);
}
async function rollAndLand(page: Page) {
  const rollBtn = page.getByRole('button', { name: /^Roll/ }).first();
  await expect(rollBtn).toBeEnabled({ timeout: 10000 });
  await rollBtn.click({ force: true });
  const landed = page.getByRole('button', { name: /^The die shows [1-6]$/ }).first();
  await expect(landed).toBeEnabled({ timeout: 15000 });
  await landed.click({ force: true });
}

for (const power of ['tornado', 'lightning', 'gems', 'spinner', 'chest', 'potion', 'freeze', 'shield', 'double', 'dice']) {
  test(`drive ${power}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'ipad-landscape');
    test.setTimeout(120_000);
    const problems: string[] = [];
    page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !m.text().includes('React Router Future')) problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(e.message));
    await setupShare(page, 4, power === 'lightning' ? 'lightning' : power);
    let seen = 0, shot = 0;
    for (let k = 0; k < 40 && seen < 3; k++) {
      const rollBtn = page.getByRole('button', { name: /^Roll/ }).first();
      const chest = page.getByRole('dialog', { name: 'Prize Chest' });
      const cont = page.getByRole('button', { name: 'Continue', exact: true });
      if (await page.getByRole('button', { name: 'Tap to start' }).isVisible() || await page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first().isVisible()) { await answerShare(page, true); continue; }
      if (await rollBtn.isEnabled().catch(() => false) && !(await cont.count())) { await rollAndLand(page); await page.waitForTimeout(1500); continue; }
      if (await chest.isVisible() && await chest.getByRole('button').first().isEnabled()) { await page.waitForTimeout(1200); await page.screenshot({ path: `${OUT}/${power}-pick.png` }); await chest.getByRole('button').first().click(); await page.waitForTimeout(500); seen++; continue; }
      if (await cont.count()) {
        const label = (await page.getByRole('dialog').last().getAttribute('aria-label')) ?? '';
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `${OUT}/${power}-card${shot++}.png` });
        const hit = !/Roll again|Lose a turn|sits this turn/.test(label);
        if (hit) seen++;
        await cont.last().dispatchEvent('click');
        if (hit) for (let f = 0; f < 6; f++) { await page.waitForTimeout(450); await page.screenshot({ path: `${OUT}/${power}-f${shot}-${f}.png` }); }
        continue;
      }
      await page.waitForTimeout(700);
    }
    expect(seen, 'the power-up showed').toBeGreaterThan(0);
    await page.screenshot({ path: `${OUT}/${power}-after.png` });
    expect(await noScroll(page)).toEqual([0, 0]);
    expect(problems).toEqual([]);
  });
}

for (const n of [1, 2, 4, 6, 7, 10]) {
  test(`sizes ${n} players`, async ({ page }, info) => {
    test.skip(info.project.name !== 'ipad-landscape');
    test.setTimeout(120_000);
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    await setupShare(page, n, 'shield');
    await answerShare(page, true);
    await rollAndLand(page);
    await page.waitForTimeout(2500);
    for (const [name, [w, h]] of Object.entries(SIZES)) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/n${n}-${name}.png` });
      expect(await noScroll(page), `${n} ${name}`).toEqual([0, 0]);
    }
    expect(problems).toEqual([]);
  });
}
