import { test, expect } from '@playwright/test';

// Class Live across two tabs on one device (the same messages go across
// devices once the cloud connects).
test('live game: lobby with name approval, start, monitor and lock, pause, podium', async ({ page, context }, info) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });

  await page.goto('/teacher/sets');
  await page.getByRole('tab', { name: 'Public sets' }).click();
  await page.getByRole('button', { name: 'Play or share' }).first().click();
  await page.getByRole('radio', { name: /Question Tracker/ }).click();
  await page.getByRole('button', { name: 'Host a live game' }).click();
  await expect(page.getByRole('heading', { name: /Live: Question Tracker/ })).toBeVisible();
  const code = (await page.getByLabel(/^Game code [A-Z]{5}$/).getAttribute('aria-label'))!.replace(/\W/g, '').slice(-5);

  const kid = await context.newPage();
  kid.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await kid.goto(`/join/${code}`);
  await kid.getByRole('button', { name: /Play/ }).last().click();
  await expect(kid.getByRole('heading', { name: 'Almost In!' })).toBeVisible();

  await expect(page.getByText('1 waiting to come in')).toBeVisible();
  await page.getByRole('button', { name: /^Let (?!everyone).* in$/ }).click();
  await expect(kid.getByRole('heading', { name: 'You Are In!' })).toBeVisible();
  // A toy to tap while the class gathers (teacher, 2026-11-13).
  await kid.getByRole('button', { name: 'Bounce piece 3' }).click({ force: true });
  await kid.screenshot({ path: 'test-results/live-lobby-toy.png' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `test-results/live-lobby-${info.project.name}.png` });
  await page.getByRole('button', { name: /Start the game/ }).click();
  await expect(kid).toHaveURL(/\/games\/star-quiz\?set=/);

  await page.getByRole('button', { name: 'My monitor' }).click();
  await page.getByRole('button', { name: 'Eyes on me, please.' }).click();
  await page.getByRole('button', { name: 'Lock all' }).click();
  await expect(kid.getByRole('dialog', { name: 'Eyes on Your Teacher' })).toBeVisible();
  await expect(kid.getByText('Eyes on me, please.')).toBeVisible();
  await kid.screenshot({ path: `test-results/live-locked-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Unlock all' }).click();
  await expect(kid.getByRole('dialog', { name: 'Eyes on Your Teacher' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Pause all' }).click();
  await expect(kid.getByRole('dialog', { name: 'Paused' })).toBeVisible();
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(kid.getByRole('dialog', { name: 'Paused' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Back to the class screen' }).click(); // closes the Live class view
  await page.screenshot({ path: `test-results/live-screen-${info.project.name}.png` });
  await page.getByRole('button', { name: 'End game' }).click();
  await page.getByRole('dialog', { name: 'End the game for everyone?' }).getByRole('button', { name: 'End game' }).click();
  await expect(page.getByRole('heading', { name: 'The Winners' })).toBeVisible();
  await expect(kid.getByRole('dialog', { name: 'Game Over!' })).toBeVisible();
  await kid.screenshot({ path: `test-results/live-podium-kid-${info.project.name}.png` });
  // The locks are in the reports.
  await page.goto('/teacher/reports');
  // With no answers logged yet the example report shows first; go back to the real one.
  const back = page.getByRole('button', { name: 'Back to my reports' });
  if (await back.waitFor({ timeout: 3000 }).then(() => true, () => false)) await back.click();
  await page.getByText('Live game locks (2)').click();
  await expect(page.getByText('Locked Everyone: "Eyes on me, please."', { exact: false })).toBeVisible();
  expect(problems).toEqual([]);
});
