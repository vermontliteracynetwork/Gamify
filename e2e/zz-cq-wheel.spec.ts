import { test } from '@playwright/test';
import { answerShare, openSetup, finishSetup } from './setup';
test('wheel debug', async ({ page }, info) => {
  test.skip(info.project.name !== 'ipad-landscape');
  test.setTimeout(90_000);
  page.on('console', (m) => console.log('CONSOLE', m.type(), m.text().slice(0, 200)));
  await page.addInitScript(() => { localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro', 'welcome-seen': true })); localStorage.setItem('dev:board-power', 'spinner'); });
  await openSetup(page, '/games/board-game');
  await finishSetup(page);
  await answerShare(page, true);
  await page.getByRole('button', { name: /^Roll/ }).first().click({ force: true });
  const landed = page.getByRole('button', { name: /^The die shows [1-6]$/ }).first();
  await landed.waitFor(); await page.waitForTimeout(2500); await landed.click({ force: true });
  await page.evaluate(() => { (window as any).__log = []; const t0 = performance.now(); const tick = () => { const d = document.querySelector('[role=dialog][aria-label="Wheel"]'); const sp = d?.querySelector('.rounded-full.border-\\[3px\\]') as HTMLElement | null; if (sp) (window as any).__log.push(Math.round(performance.now() - t0) + ':' + sp.style.transform); if (performance.now() - t0 < 6000) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  await page.waitForTimeout(6500);
  console.log((await page.evaluate(() => (window as any).__log)).filter((_: any, i: number) => i % 15 === 0).join('  '));
  console.log(await page.evaluate(() => [matchMedia('(prefers-reduced-motion: reduce)').matches, document.documentElement.dataset.motion, localStorage.getItem('gamify:settings')].join(' | ')));
  for (let i = 0; i < 2; i++) {
    const t = await page.evaluate(() => { const d = document.querySelector('[role=dialog][aria-label="Wheel"]'); const sp = d?.querySelector('.rounded-full.border-\\[3px\\]') as HTMLElement | null; return d ? `${sp?.style.transform} | ${d.textContent?.slice(0, 60)}` : 'none'; });
    console.log(i, t);
    if (i % 4 === 0) await page.screenshot({ path: `/tmp/claude-0/s/572011880455/scratchpad/shots/cq/wheel-${i}.png` });
    await page.waitForTimeout(500);
  }
});
