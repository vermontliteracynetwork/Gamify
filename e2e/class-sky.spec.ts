import { test, expect, type Page } from '@playwright/test';
import { answerSolo } from './setup';

// Question Tracker with the class: each student's stars in their own color
// fill one sky on the big screen; first to 2 right ends it.
test('Question Tracker class sky: star colors, first to a number right ends it', async ({ page, context }, info) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await page.goto('/teacher/sets');
  await page.getByRole('tab', { name: 'Public sets' }).click();
  await page.getByRole('button', { name: 'Play or share' }).first().click();
  await page.getByRole('radio', { name: /Question Tracker/ }).click();
  await page.getByRole('button', { name: 'Host a live game' }).click();
  const code = (await page.getByLabel(/^Game code [A-Z]{5}$/).getAttribute('aria-label'))!.replace(/\W/g, '').slice(-5);
  await page.getByRole('button', { name: 'Game settings' }).click();
  await page.getByRole('radio', { name: 'First to a number right' }).click();
  await page.getByLabel('Right answers').fill('2');
  await page.getByRole('button', { name: 'Done' }).click();

  const kid = await context.newPage();
  kid.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await kid.goto(`/join/${code}`);
  await kid.getByRole('button', { name: /Play/ }).last().click();
  await page.getByRole('button', { name: /^Let (?!everyone).* in$/ }).click();
  await expect(kid.getByText('Your star color')).toBeVisible();
  await kid.screenshot({ path: `test-results/sky-kid-lobby-${info.project.name}.png` });
  await page.getByRole('button', { name: /Start the game/ }).click();
  await expect(kid).toHaveURL(/\/games\/question-tracker\?set=/);
  // Live students go straight into play: no welcome or setup (2026-10-31).
  await expect(kid.getByRole('button', { name: 'Play', exact: true })).toHaveCount(0);
  await answerSolo(kid);
  await expect(page.getByRole('img', { name: '1 stars in the class sky' })).toBeVisible({ timeout: 8000 });
  await page.screenshot({ path: `test-results/sky-host-${info.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight - (document.getElementById('teacher-footer')?.getBoundingClientRect().height ?? 0))).toBeLessThanOrEqual(1);
  await kid.screenshot({ path: `test-results/sky-kid-${info.project.name}.png` });
  await answerSolo(kid);
  await expect(page.getByRole('heading', { name: 'The Winners' })).toBeVisible({ timeout: 8000 });
  expect(problems).toEqual([]);
});
