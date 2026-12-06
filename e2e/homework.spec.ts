import { test, expect } from '@playwright/test';
import { answerSolo, startTurn } from './setup';

// Homework (owner, 2026-12-05, queue 275-298): made in Create an Activity for
// a class, with a start and an end date (never "Due"), how the game ends and
// every setting; the link is made once; the student's link joins by itself
// (loading, then Who's Playing with the names centered), the student only
// presses Play and sees their own player card (name filled in, the computer
// with a silly name and no level), and when the goal is met the homework
// done screen shows, never "look at your teacher".
test('Homework: one link, joins by itself, the student plays, then the done screen', async ({ page }, info) => {
  test.setTimeout(180_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro' })); });
  await page.goto('/teacher/classes');
  await page.getByRole('button', { name: 'Add a class', exact: true }).click();
  await page.getByLabel('New class name').fill('Room 9');
  await page.getByRole('button', { name: 'Add a class', exact: true }).last().click();
  await page.getByLabel('Add students (type or paste names, one per line)').fill('Ava\nBen\nCy');
  await page.getByRole('button', { name: 'Add 3 students' }).click();

  await page.goto('/teacher/activity?game=four-in-a-row');
  await page.getByRole('radio', { name: /^Homework/ }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click(); // theme: Classic
  await page.getByRole('searchbox', { name: 'Search titles and tags' }).fill('Animals');
  await page.getByRole('radio', { name: /^Animals and habitats/ }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  // Homework must have a class: no "Anyone with the code".
  await expect(page.getByRole('radio', { name: /Anyone with the code/ })).toHaveCount(0);
  await page.getByRole('radio', { name: /Room 9/ }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  // Start and End, never "Due"; how the game ends is a drop-down.
  await expect(page.getByText(/^Due$/)).toHaveCount(0);
  await expect(page.getByLabel('Start')).toBeVisible();
  await expect(page.getByLabel('End', { exact: true })).toBeVisible();
  await page.getByLabel('How the game ends').selectOption('questions');
  await page.getByLabel('Number of questions').fill('2');
  // Additional settings: closed until opened; the computer level is the teacher's.
  await expect(page.getByLabel('Computer level')).toHaveCount(0);
  await page.getByRole('button', { name: 'Additional settings' }).click();
  await page.getByLabel('Computer level').selectOption('easy');
  await page.screenshot({ path: `test-results/homework-how-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('2 right answers')).toBeVisible();
  // Two fast presses still make one code.
  const make = page.getByRole('button', { name: /Make the homework link|Making the link/ });
  await make.dblclick();
  const box = page.getByLabel(/^Game code [A-Z]{5}/);
  await expect(box).toHaveCount(1);
  const code = ((await box.getAttribute('aria-label')) ?? '').slice(-5);
  const codes = await page.evaluate(() => (JSON.parse(localStorage.getItem('gamify:settings') ?? '{}')['game-codes'] ?? []) as { due?: string }[]);
  expect(codes.filter((c) => c.due).length).toBe(1);
  await page.screenshot({ path: `test-results/homework-link-${info.project.name}.png` });

  // The student's link: a loading screen, then Who's Playing (no code boxes).
  await page.evaluate(() => localStorage.removeItem('gamify:teacher-session'));
  await page.goto(`/join/${code}`);
  await expect(page.getByRole('heading', { name: /Who.s playing/i })).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('button', { name: "I'm not on the list" })).toHaveCount(0);
  // Names centered: the row of names sits in the middle of the page.
  const names = page.getByRole('button', { name: /^(Ava|Ben|Cy)$/ });
  await expect(names).toHaveCount(3);
  // Each row of names is centered (on a phone they wrap into two rows).
  const vw = page.viewportSize()!.width;
  const boxes = await Promise.all((await names.all()).map(async (b) => (await b.boundingBox())!));
  for (const y of new Set(boxes.map((b) => Math.round(b.y)))) {
    const row = boxes.filter((b) => Math.round(b.y) === y);
    const left = Math.min(...row.map((b) => b.x)); const right = Math.max(...row.map((b) => b.x + b.width));
    expect(Math.abs((left + right) / 2 - vw / 2)).toBeLessThan(24);
  }
  await page.screenshot({ path: `test-results/homework-who-${info.project.name}.png` });
  await names.first().click();

  // The game: Play, then only the player card (no Share or Solo, no level).
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('radio', { name: /^Share/ })).toHaveCount(0);
  await expect(page.getByRole('combobox', { name: 'Computer level' })).toHaveCount(0);
  await expect(page.getByText('Ava', { exact: true })).toBeVisible();
  await page.screenshot({ path: `test-results/homework-players-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Play', exact: true }).click();

  // Two right answers end it: the homework done screen.
  for (let turn = 0; turn < 2; turn++) {
    await startTurn(page);
    await answerSolo(page);
    if (turn === 0) {
      await page.getByRole('button', { name: 'Drop in column 4' }).click();
    }
  }
  await expect(page).toHaveURL(/\/homework-done/, { timeout: 15000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(/You've completed your homework!/i);
  await expect(page.getByText('Have another assignment?')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Join' })).toBeVisible();
  // A student page: the logo only, no site links, prices or log in.
  await expect(page.getByRole('link', { name: 'Pricing' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Log in/ })).toHaveCount(0);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `test-results/homework-done-${info.project.name}.png` });
  expect(problems).toEqual([]);
  // A reload of the done screen plays no sound (a browser blocks sound no tap started) and warns of nothing.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(/You've completed your homework!/i);
  await page.waitForTimeout(800);
  expect(problems).toEqual([]);
});

// From Play or share, Homework hands off to Create an Activity with the game,
// the set and Homework already ticked, starting at the first step not made.
test('Play or share: Homework opens Create an Activity with its choices ticked', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro' })); });
  await page.goto('/teacher/activity?game=four-in-a-row&set=lib-example-addition&when=homework');
  await expect(page.getByRole('heading', { name: /Pick a Theme/i })).toBeVisible();
  await expect(page.getByText('Homework', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/Addition facts 0 to 10, 20 questions/).first()).toBeVisible();
});
