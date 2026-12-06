import { test, expect, type Page } from '@playwright/test';
import { finishSetup, noPowerUps, openSetup, showSetting } from './setup';

// Universal means universal (owner, 2026-12-04; reviewer 2026-12-06): THE score
// rows are shared, so every team game is opened with 4, 6, 7 and 10 teams on an
// upright iPad and a short laptop window. The game screen never scrolls, the
// rows never slide under the top buttons, and every row shows whole.
const GAMES = ['game-show', 'road-hop', 'lunch-rush', 'pinball', 'castle-quest', 'bowling'];
const SIZES = [[820, 1180], [1180, 820], [1190, 540], [1440, 900]] as const;

async function check(page: Page, what: string) {
  const r = await page.evaluate(() => {
    const aside = document.querySelector('aside[aria-label]') as HTMLElement | null;
    const box = aside?.getBoundingClientRect();
    const tops = [...document.querySelectorAll('button')].filter((b) => /Close the game|Full screen|Settings|Tips|Report/.test(b.getAttribute('aria-label') ?? '')).map((b) => b.getBoundingClientRect()).filter((b) => b.width && b.top < 120);
    const under = !!box && tops.some((b) => b.left < box.right && b.right > box.left && b.top < box.bottom && b.bottom > box.top);
    const cut = [...(aside?.querySelectorAll('li') ?? [])].some((li) => li.scrollWidth > li.clientWidth + 2);
    const scroll = document.documentElement.scrollHeight - window.innerHeight - (document.getElementById('teacher-footer')?.getBoundingClientRect().height ?? 0);
    // Every score row and the round box sit inside the screen, top to bottom.
    const out = [...(aside?.querySelectorAll('li') ?? []), ...document.querySelectorAll('.score-card')].some((el) => { const b = el.getBoundingClientRect(); return b.height > 0 && (b.top < -0.5 || b.bottom > window.innerHeight + 0.5); });
    // Bowling's frame boxes stay readable, never shrunk to fit (reviewer, 2026-12-06).
    const boxes = [...document.querySelectorAll<HTMLElement>('[data-frame-box]')].filter((b) => b.getBoundingClientRect().width > 0);
    const small = boxes.some((b) => b.getBoundingClientRect().width < 20 || (!b.textContent && parseFloat(getComputedStyle(b).fontSize) < 11));
    return { found: !!aside, under, cut, scroll, out, small };
  });
  expect(r.found, `${what}: scores shown`).toBe(true);
  expect(r.under, `${what}: scores clear of the top buttons`).toBe(false);
  expect(r.cut, `${what}: every row whole`).toBe(false);
  expect(r.out, `${what}: every row inside the screen`).toBe(false);
  expect(r.small, `${what}: frame boxes big enough to read`).toBe(false);
  // Not even 1px (reviewer, 2026-12-06: a 1px allowance hid a real overflow).
  expect(r.scroll, `${what}: no page scroll`).toBeLessThanOrEqual(0);
}

for (const game of GAMES) test(`score rows fit with many teams: ${game}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'ipad-portrait', 'sizes are set inside the test');
  test.setTimeout(240_000);
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
  await noPowerUps(page, game);
  for (const n of [4, 6, 7, 10]) {
    await page.setViewportSize({ width: 820, height: 1180 });
    await openSetup(page, `/games/${game}`);
    const add = page.getByRole('button', { name: 'Add team' });
    await showSetting(page, add);
    for (let i = 2; i < n; i++) await add.click();
    await finishSetup(page);
    // The turn card sits over the game; the rows behind it are what is checked.
    await page.waitForTimeout(1200);
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(600);
      await page.screenshot({ path: `test-results/rows-${game}-${n}-${w}x${h}.png` });
      await check(page, `${game} ${n} teams ${w}x${h}`);
    }
  }
});
