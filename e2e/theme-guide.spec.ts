import { test, expect } from '@playwright/test';
import { GAMES } from '../src/games/registry';

// Theme guides in the blog (teacher, 2026-10-28): every game has one; each
// piece shows the Classic look marked Example (on screen only), its size and
// tips; the downloads are blank templates.
// One main guide for each game (owner, 2026-12-05): the design part is on the
// How-to Guide, for paid plans; Game Show's is free.
test('Blog theme guides: one per game, every piece with its size, blank downloads only', async ({ page }, info) => {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/blog');
  await page.getByRole('button', { name: 'How-to guides', exact: true }).click();
  for (const g of GAMES) await expect(page.getByRole('link', { name: new RegExp(`How-to Guide: ${g.name}`) })).toBeVisible();
  await page.getByRole('button', { name: 'Themes', exact: true }).click();
  await expect(page.getByRole('link', { name: /Designing a Theme File, Step by Step/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Theme Guide:/ })).toHaveCount(0);
  await page.screenshot({ path: `test-results/guide-list-${info.project.name}.png` });

  // Signed out: the design part is locked behind a log in.
  await page.evaluate(() => localStorage.removeItem('gamify:teacher-session'));
  await page.goto('/blog/themes/bowling');
  await expect(page).toHaveURL(/\/blog\/how-to-play\/bowling#design$/);
  await expect(page.getByRole('heading', { level: 1, name: /How-to Guide: Bowling/ })).toBeVisible();
  await expect(page.getByText('Log in as a teacher to see the theme guide', { exact: false })).toBeVisible();
  // Free plan: Game Show's guide is open, Bowling's is locked behind Plus.
  await page.evaluate(() => { localStorage.setItem('gamify:teacher-session', JSON.stringify({ name: 'T', at: '2026-10-24T00:00:00.000Z' })); localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'free', 'welcome-seen': true })); });
  await page.goto('/blog/how-to-play/game-show#design');
  await expect(page.getByRole('heading', { name: 'Every piece', exact: true })).toBeVisible();
  await page.goto('/blog/how-to-play/bowling');
  await expect(page.getByText('The theme guide and templates for this game come with Plus', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { level: 4 })).toHaveCount(0);
  await page.goto('/blog/themes/bowling/print');
  await expect(page.getByText('The theme guide and templates for this game come with Plus', { exact: false })).toBeVisible();
  await page.evaluate(() => localStorage.setItem('gamify:settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('gamify:settings') ?? '{}'), tier: 'plus' })));
  await page.goto('/blog/how-to-play/bowling#design');
  const peg = GAMES.find((g) => g.id === 'bowling')!;
  for (const p of peg.themePieces.filter((x) => !x.colorOnly)) await expect(page.getByRole('heading', { level: 4, name: new RegExp(p.label) }).first()).toBeVisible();
  await expect(page.getByText(`${peg.themePieces.find((x) => !x.colorOnly)!.width} x ${peg.themePieces.find((x) => !x.colorOnly)!.height} px`).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Power-ups' }).first()).toBeVisible();
  await expect(page.getByText('transparent', { exact: false }).first()).toBeVisible();
  // Advice to make each power-up clearly different (queue 303), never a block.
  const distinct = page.getByText(/We recommend making every power-up look clearly different/);
  await distinct.scrollIntoViewIfNeeded();
  await expect(distinct).toBeVisible();
  await page.screenshot({ path: `test-results/guide-distinct-${info.project.name}.png` });
  await page.screenshot({ path: `test-results/guide-peg-${info.project.name}.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);

  const wait = page.waitForEvent('download');
  await page.getByRole('button', { name: /Digital design file/ }).click();
  const file = await wait;
  expect(file.suggestedFilename()).toBe('bowling-theme-digital-design.pdf');

  await page.getByRole('link', { name: /printable pages/i }).click();
  await expect(page.getByText('pages, one for each piece', { exact: false })).toBeVisible();
  await expect(page.getByText('EXAMPLE')).toHaveCount(0);
  await page.getByRole('link', { name: 'Back to the How-to Guide' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /How-to Guide: Bowling/ })).toBeVisible();
  expect(problems).toEqual([]);
});
