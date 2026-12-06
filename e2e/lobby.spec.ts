import { test, expect } from '@playwright/test';

// The live lobby (teacher, 2026-10-26): how the class plays, and every student
// on the class's one question set (no sets per student, owner 2026-12-05). Two tabs on one
// device here; the same messages cross devices through the cloud.
test('lobby: play together toward a goal, every student on the class question set', async ({ page, context }, info) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });

  await page.goto('/teacher/sets');
  await page.getByRole('tab', { name: 'Public sets' }).click();
  await page.getByRole('button', { name: 'Play or share' }).first().click();
  await page.getByRole('radio', { name: /Question Tracker/ }).click();
  await page.getByRole('button', { name: 'Host a live game' }).click();
  const code = (await page.getByLabel(/^Game code [A-Z]{5}$/).getAttribute('aria-label'))!.replace(/\W/g, '').slice(-5);

  const kid = await context.newPage();
  kid.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await kid.goto(`/join/${code}`);
  await kid.getByRole('button', { name: /Play/ }).last().click();
  await page.getByRole('button', { name: /^Let (?!everyone).* in$/ }).click();
  await expect(kid.getByRole('heading', { name: 'You Are In!' })).toBeVisible();

  await page.getByRole('button', { name: 'Game settings' }).click();
  await page.getByRole('radio', { name: /^Cooperative/ }).click();
  await page.getByLabel('Class goal (right answers together)').fill('25');
  // No lobby groups (owner, 2026-11-30) and no set for each student (owner, 2026-12-05).
  await expect(page.getByRole('button', { name: 'Add a group' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByLabel(/^Question set for /)).toHaveCount(0);
  await page.screenshot({ path: `test-results/lobby-${info.project.name}.png`, fullPage: true });
  await page.getByRole('button', { name: /Start the game/ }).click();
  // The student lands in the game with the class's set.
  await expect(kid).toHaveURL(/\/games\/question-tracker\?set=/);
  await expect(page.getByText('Class goal: 0 of 25 right answers')).toBeVisible();
  expect(problems).toEqual([]);
});
