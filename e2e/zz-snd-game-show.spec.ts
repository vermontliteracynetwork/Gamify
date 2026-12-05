import { test, expect, type Page } from '@playwright/test';
import { answerShare, finishSetup, noPowerUps, openSetup, showSetting, startTurn, tapAway } from './setup';
import { dealCards } from '../src/games/game-show/cards';
import { gameShowManifest } from '../src/games/game-show/manifest';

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


function watch(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  return problems;
}

test('Game Show: surprise cards with two teams', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems = watch(page);
  await page.goto('/games/game-show');
  await page.screenshot({ path: `test-results/gameshow-welcome-${info.project.name}.png` });
  await openSetup(page, '/games/game-show');
  await page.getByRole('radio', { name: 'Surprise cards' }).click();
  await page.screenshot({ path: `test-results/gameshow-setup-board-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.screenshot({ path: `test-results/gameshow-setup-sets-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  // One try is the default; this game turns on three (teacher, 2026-10-31).
  // Tries is a slider now (teacher, 2026-11-06): One try, 3 tries, Unlimited.
  const tries = page.getByRole('slider', { name: /Tries for each turn/ });
  await showSetting(page, tries);
  await expect(tries).toHaveAttribute('aria-valuetext', 'One try');
  await tries.fill('1');
  await expect(tries).toHaveAttribute('aria-valuetext', '3 tries');
  await showSetting(page, page.getByRole('radio', { name: '4 x 3' }));
  await page.getByRole('radio', { name: '4 x 3' }).click();
  await showSetting(page, page.getByRole('switch', { name: /Double Star/ }));
  await expect(page.getByRole('switch', { name: /Double Star/ })).toBeChecked();
  // Taking or trading points starts off (market research, 2026-10-31).
  // No stealing power-ups at all (teacher, 2026-11-24).
  await expect(page.getByRole('switch', { name: /Sneaky Magnet/ })).toHaveCount(0);
  await expect(page.getByRole('switch', { name: /Swap Spinner/ })).toHaveCount(0);
  await page.screenshot({ path: `test-results/gameshow-setup-options-${info.project.name}.png` });
  await finishSetup(page);

  // Team 1: the turn card (icon only) comes first, then the question; a
  // right answer picks card 1 and it turns over (teacher, 2026-11-01).
  await expect(page.getByRole('button', { name: 'Tap to start' })).toBeVisible();
  await page.screenshot({ path: `test-results/gameshow-turncard-${info.project.name}.png` });
  await startTurn(page);
  await expect(page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first()).toBeVisible();
  await page.screenshot({ path: `test-results/gameshow-question-${info.project.name}.png` });
  await answerShare(page, true);
  await page.getByRole('button', { name: /^Card 1(,|$)/ }).click();
  // Frame check: the card turns over in 3D, then the prize box opens.
  if (info.project.name === 'ipad-landscape') for (let f = 0; f < 7; f++) { await page.screenshot({ path: `test-results/gameshow-flip-${f}.png` }); await page.waitForTimeout(150); }
  const reveal = page.getByRole('dialog');
  await expect(reveal).toBeVisible();
  await page.screenshot({ path: `test-results/gameshow-reveal-${info.project.name}.png` });
  // The prize card closes with a tap anywhere, no X or Continue (teacher, 2026-12-04).
  await page.waitForTimeout(700);
  await page.mouse.click(20, 20);
  await expect(page.getByRole('button', { name: 'Tap to start' })).toBeVisible();
  await page.screenshot({ path: `test-results/gameshow-board-${info.project.name}.png`, fullPage: true });

  // A turned card leaves the board, the background showing in its spot (teacher, 2026-12-04).
  await expect(page.getByRole('button', { name: /^Card 1(,|$)/ })).toBeHidden();
  // Team 2: a miss brings a new question; three misses keep the card closed
  // and pass the turn back (teacher, 2026-10-31).
  await answerShare(page, false);
  await expect(page.getByRole('dialog').getByText('Try 2 of 3')).toBeVisible();
  await answerShare(page, false);
  await expect(page.getByRole('dialog').getByText('Try 3 of 3')).toBeVisible();
  await answerShare(page, false);
  // No card turns over; Team 1's turn card is back.
  await expect(page.getByRole('button', { name: 'Tap to start' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Card 1(,|$)/ })).toBeHidden();
  // No scrolling, ever.
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(1);
  expect(problems).toEqual([]);
});

test('Game Show: category grid, class vs the computer', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems = watch(page);
  // Squares can hide power-ups now (teacher, 2026-11-06); this test counts points.
  await noPowerUps(page, 'game-show');
  await openSetup(page, '/games/game-show');
  await page.getByRole('radio', { name: 'Category grid' }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const search = page.getByRole('searchbox', { name: 'Search titles and tags' });
  await search.fill('Rhyming');
  await page.getByRole('checkbox', { name: /^Rhyming words/ }).click();
  await search.fill('Shapes');
  await page.getByRole('checkbox', { name: /^Shapes/ }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  // Options: tries for each turn (teacher, 2026-10-31).
  await expect(page.getByRole('slider', { name: /Tries for each turn/ })).toBeVisible();
  // Power-ups have their own page (teacher, 2026-11-13).
  while (!(await page.getByRole('button', { name: /^Remove / }).first().isVisible())) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: /^Remove / }).first().click();
  // One team plays the computer; there is no other-side choice (owner, 2026-11-27).
  await expect(page.getByRole('radiogroup', { name: 'Who is the other side?' })).toHaveCount(0);
  await page.screenshot({ path: `test-results/gameshow-setup-teams-${info.project.name}.png` });
  await finishSetup(page);
  await startTurn(page);
  await page.getByRole('button', { name: 'Shapes, 300 points' }).click();
  await answerShare(page, true);
  await expect(page.getByLabel('300 points', { exact: true })).toBeVisible();
  // The class taps once to let the computer start (teacher, 2026-11-24), then it thinks and moves on its own.
  await startTurn(page);
  await expect(page.getByText(/ is thinking\.\.\.$/)).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: `test-results/gameshow-grid-${info.project.name}.png`, fullPage: true });
  await expect(page.getByText(/ (got it|missed)!$/).first()).toBeVisible({ timeout: 15000 });
  // Its answer waits for a tap too.
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  expect(problems).toEqual([]);
});

test('Game Show: teams from the class list, balanced, and saved', async ({ page }, info) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('gamify:classrooms')) return;
    localStorage.setItem('gamify:classrooms', JSON.stringify([{ id: 'c1', name: 'Room 7', ownerId: 'local-teacher', createdAt: '', joinCode: 'BCDFG' }]));
    localStorage.setItem('gamify:students', JSON.stringify(['Ava', 'Ben', 'Cal', 'Dee'].map((n, i) => ({ id: `s${i}`, classroomId: 'c1', name: n, picturePassword: ['cat', 'dog'] }))));
  });
  // No class-list picker on team setup (owner, 2026-12-05); random teams from
  // an activity bring the class list in.
  await openSetup(page, '/games/game-show?teams=random');
  await page.getByRole('radio', { name: 'Surprise cards' }).click();
  // Students go on teams right under the teams, each as their own card (owner, 2026-11-27).
  await showSetting(page, page.getByRole('button', { name: 'Balanced teams' }));
  await page.getByRole('button', { name: 'Balanced teams' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: /^(Ava|Ben|Cal|Dee)$/ })).toHaveCount(4);
  await page.getByLabel('Name these teams').fill('Reading groups');
  await page.getByRole('button', { name: 'Save teams' }).click();
  await expect(page.getByRole('button', { name: 'Reading groups' })).toBeVisible();
  await page.screenshot({ path: `test-results/gameshow-class-teams-${info.project.name}.png`, fullPage: true });
  await finishSetup(page);
  await startTurn(page);
  // A different student answers each turn (market research, 2026-10-31).
  await expect(page.getByRole('dialog').getByText(/^(Ava|Ben|Cal|Dee) answers this one$/)).toBeVisible();
});

test('Share Mirror: a student sees the big-screen question close up, with their own text size and contrast', async ({ page, context }, info) => {
  test.setTimeout(90_000);
  await openSetup(page, '/games/game-show');
  await page.getByRole('radio', { name: 'Category grid' }).click();
  await finishSetup(page);
  // The turn card first; then the board is open to pick a square.
  await startTurn(page);
  await page.getByRole('button', { name: /settings/i }).first().click();
  await page.getByRole('tab', { name: 'Teacher' }).click();
  // No teacher PIN (teacher, 2026-12-04).
  await page.getByRole('button', { name: 'Make a mirror code' }).click();
  const code = (await page.getByLabel(/^Game code [A-Z]{5}$/).getAttribute('aria-label'))!.slice(-5);
  await page.keyboard.press('Escape');

  const kid = await context.newPage();
  await kid.goto(`/join/${code}`);
  await expect(kid).toHaveURL(new RegExp(`/mirror/${code}`));
  await expect(kid.getByRole('heading', { name: 'Waiting for the Next Question' })).toBeVisible();

  await page.getByRole('button', { name: /, 100 points$/ }).first().click();
  const prompt = (await page.getByRole('dialog').getByRole('heading', { level: 2 }).innerText()).trim();
  await expect(kid.getByRole('heading', { level: 1, name: prompt })).toBeVisible();
  await kid.getByRole('button', { name: 'Bigger words' }).click();
  await kid.getByRole('button', { name: 'High contrast' }).click();
  await kid.screenshot({ path: `test-results/mirror-${info.project.name}.png` });
});

test('Game Show: tap a team picture to pick another from the theme', async ({ page }, info) => {
  await openSetup(page, '/games/game-show');
  await page.getByRole('radio', { name: 'Surprise cards' }).click();
  await showSetting(page, page.getByRole('button', { name: /^Pick a team picture for / }));
  const first = page.getByRole('button', { name: /^Pick a team picture for / }).first();
  await first.click();
  const menu = page.getByRole('group', { name: /^Pick a team picture for / });
  await expect(menu.getByRole('button')).toHaveCount(10);
  await page.screenshot({ path: `test-results/gameshow-team-icons-${info.project.name}.png` });
  // Picking the second team's picture trades the two.
  await menu.getByRole('button', { name: /^Team picture 2, .* has it/ }).click();
  await expect(menu).toHaveCount(0);
  await page.getByRole('button', { name: /^Pick a team picture for / }).nth(1).click();
  await expect(page.getByRole('group', { name: /^Pick a team picture for / }).getByRole('button', { name: 'Team picture 1', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

// The power-up chart (owner, 2026-12-05): each Game Show power-up is a card
// on the board and plays the moment it turns over. Luck is fixed (every roll
// 0.05), so the test knows where each power-up card sits on a 6 x 6 board.
const ROLL = 0.05;
const deckFor = () => dealCards(36, () => ROLL, gameShowManifest.items!.classic);
const cardOf = (ability: string) => deckFor().findIndex((c) => c.kind === 'power' && c.item.ability === ability) + 1;
const pointsCard = () => deckFor().findIndex((c) => c.kind === 'points') + 1;

async function powerGame(page: Page) {
  await page.addInitScript((roll) => {
    (window as unknown as { realRandom: () => number }).realRandom = Math.random;
    Math.random = () => roll;
    const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
    localStorage.setItem('gamify:settings', JSON.stringify({ ...s, 'setup:game-show': { board: 'cards', cardCount: 36, who: 'teams', powerOff: [] } }));
  }, ROLL);
  await openSetup(page, '/games/game-show');
  await finishSetup(page);
  // Team 1 wins a points card first, so it has XP; Team 2 misses.
  await answerShare(page, true);
  await page.getByRole('button', { name: `Card ${pointsCard()}`, exact: true }).click();
  await tapAway(page, page.getByRole('dialog', { name: '+10' }));
  await answerShare(page, false);
  await answerShare(page, true);
}
const score = (page: Page, n: number) => page.getByLabel(`${n} points`, { exact: true });

test('Game Show power-up: the Prize Chest opens 3 power-ups to choose from', async ({ page }, info) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  await powerGame(page);
  // Prize Chest: choose 1 of 3, then it plays.
  await page.getByRole('button', { name: `Card ${cardOf('chest')}`, exact: true }).click();
  const chest = page.getByRole('dialog', { name: 'Prize Chest' });
  await expect(chest.getByRole('button')).toHaveCount(3, { timeout: 8000 });
  await page.screenshot({ path: `test-results/gameshow-chest-${info.project.name}.png` });
  await chest.getByRole('button').first().click();
  await expect(chest).toBeHidden();
  // Then the power-up it chose plays (with fixed luck, the Mystery Box).
  await tapAway(page, page.getByRole('dialog', { name: /^Mystery Box/ }));
  await expect(score(page, 20)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(1);
  expect(problems).toEqual([]);
});

for (const [ability, name, check] of [
  ['gems', "Bag O' Gems", async (page: Page) => { await expect(score(page, 135)).toBeVisible(); await expect(score(page, 125)).toBeVisible(); }],
  ['lightning', 'Lightning', async (page: Page) => { await expect(score(page, 5)).toBeVisible(); }],
  ['double', 'Double Star', async (page: Page) => { await expect(score(page, 20)).toBeVisible(); }],
  ['mystery', 'Mystery Box', async (page: Page) => { await expect(score(page, 20)).toBeVisible(); }],
] as const) {
  test(`Game Show power-up: ${name} plays its XP`, async ({ page }, info) => {
    test.setTimeout(120_000);
    const problems = watch(page);
    await powerGame(page);
    await page.getByRole('button', { name: `Card ${cardOf(ability)}`, exact: true }).click();
    const pop = page.getByRole('dialog', { name: new RegExp(`^${name}`) });
    await expect(pop).toBeVisible({ timeout: 8000 });
    await page.screenshot({ path: `test-results/gameshow-${ability}-${info.project.name}.png` });
    await tapAway(page, pop);
    await check(page);
    expect(problems).toEqual([]);
  });
}

test('Game Show power-up: the Wheel spins to a power-up, then it plays', async ({ page }, info) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  await powerGame(page);
  // Real luck again for the spin itself (the cards are dealt already).
  await page.evaluate(() => { Math.random = (window as unknown as { realRandom: () => number }).realRandom; });
  await page.getByRole('button', { name: `Card ${cardOf('spinner')}`, exact: true }).click();
  const wheel = page.getByRole('dialog', { name: 'Wheel' });
  await expect(wheel).toBeVisible({ timeout: 8000 });
  if (info.project.name === 'ipad-landscape') for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/gameshow-wheel-${f}.png` }); await page.waitForTimeout(350); }
  await expect(wheel.getByText(/^You get .+!$/)).toBeVisible({ timeout: 10000 });
  await page.screenshot({ path: `test-results/gameshow-wheel-${info.project.name}.png` });
  await tapAway(page, wheel);
  // The power-up it landed on plays next.
  await expect(page.getByRole('dialog', { name: /^(Double Star|Mystery Box|Bag O' Gems|Freeze|Tornado|Lightning)/ })).toBeVisible();
  expect(problems).toEqual([]);
});

test('Game Show power-up: Tornado whirls every closed card to a new spot', async ({ page }, info) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  await powerGame(page);
  const closed = async () => (await page.getByRole('button', { name: /^Card \d+$/ }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).join();
  await page.getByRole('button', { name: `Card ${cardOf('tornado')}`, exact: true }).click();
  const pop = page.getByRole('dialog', { name: /^Tornado/ });
  await expect(pop).toBeVisible({ timeout: 8000 });
  const before = await closed();
  await page.waitForTimeout(600);
  await page.mouse.click(6, page.viewportSize()!.height - 6);
  if (info.project.name === 'ipad-landscape') for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/gameshow-tornado-${f}.png` }); await page.waitForTimeout(200); }
  await expect.poll(closed).not.toBe(before);
  await expect(page.getByRole('button', { name: 'Tap to start' })).toBeVisible({ timeout: 8000 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(1);
  expect(problems).toEqual([]);
});

test('Game Show power-up: Freeze skips your next turn', async ({ page }) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  await powerGame(page);
  await page.getByRole('button', { name: `Card ${cardOf('freeze')}`, exact: true }).click();
  await tapAway(page, page.getByRole('dialog', { name: /^Freeze/ }));
  // Team 2 misses; Team 1 is frozen, so Team 2 goes again.
  await answerShare(page, false);
  await expect(page.getByText(/is frozen and skips this turn\.$/)).toBeVisible({ timeout: 8000 });
  expect(problems).toEqual([]);
});
