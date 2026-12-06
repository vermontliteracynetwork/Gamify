import { test, expect } from '@playwright/test';

// The Marketing portal (owner, 2026-12-06, queue 324-327): an agency's client
// portal, one request at a time, each post in its platform frame; the calendar
// shows every post in its full shape and a double tap opens it to edit; the
// launch-week posting rhythm; the daily and weekly reports.
test('Marketing: one request at a time in its frame, edit from the calendar, rhythm and reports', async ({ page }, info) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/owner?s=marketing');
  await page.locator('input[autocomplete="one-time-code"]').last().fill('2468');
  await expect(page.getByText('Type the same PIN again', { exact: false })).toBeVisible();
  await page.locator('input[autocomplete="one-time-code"]').last().fill('2468');
  await expect(page.getByRole('heading', { name: 'Your marketing team' })).toBeVisible();

  // For your OK: one post, in the frame it will have, with a count.
  await expect(page.getByText(/^1 of \d+$/)).toBeVisible();
  await expect(page.getByRole('figure', { name: /How it will look on/ })).toHaveCount(1);
  await page.screenshot({ path: `test-results/mkt-ok-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Next post' }).click();
  await expect(page.getByText(/^2 of \d+$/)).toBeVisible();

  // Calendar: double tap a post to edit everything, save it back.
  await page.getByRole('tab', { name: 'Calendar' }).click();
  await page.screenshot({ path: `test-results/mkt-calendar-${info.project.name}.png` });
  const first = page.getByRole('list', { name: 'Four weeks of posts' }).getByRole('button').first();
  await first.dblclick();
  const hook = page.getByLabel('Hook (first line or first 2 seconds)');
  await expect(hook).toBeVisible();
  await page.screenshot({ path: `test-results/mkt-edit-${info.project.name}.png` });
  await hook.fill('A hook the owner wrote herself');
  await page.getByRole('button', { name: 'Save and put it on the calendar' }).click();
  await expect(hook).toHaveCount(0);
  await expect(page.getByRole('button', { name: /A hook the owner wrote herself/ })).toBeVisible();

  // A single tap opens the post in its frame.
  await page.getByRole('button', { name: /A hook the owner wrote herself/ }).click();
  await expect(page.getByText('Edited by you')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();

  // Posting rhythm: TikTok at least one video every day.
  await page.getByRole('tab', { name: 'Posting rhythm' }).click();
  await expect(page.getByText('At least 1 video every day (your rule).')).toBeVisible();
  // A table when it fits, one card a day when it does not (reviewer, 2026-12-06).
  await expect(page.getByText('Day 7', { exact: true }).locator('visible=true').first()).toBeVisible();
  await page.screenshot({ path: `test-results/mkt-rhythm-${info.project.name}.png` });

  // Email: the 4 launch-week emails, blocks to reorder, a phone and computer preview.
  await page.getByRole('tab', { name: 'Email' }).click();
  const emails = page.getByRole('navigation', { name: 'Emails' }).getByRole('button');
  await expect(emails).toHaveCount(4);
  const subject = page.getByLabel('Subject', { exact: true });
  await subject.fill('Gamify is here for every K-12 class');
  await expect(page.frameLocator('iframe[title="Email preview"]').getByText('Unsubscribe')).toBeVisible();
  const blocks = page.getByRole('list', { name: 'Blocks in this email' }).getByRole('listitem');
  const firstKind = await blocks.first().locator('span.uppercase').textContent();
  await blocks.first().getByRole('button', { name: 'Move down' }).click();
  await expect(blocks.nth(1).locator('span.uppercase')).toHaveText(firstKind ?? '');
  await page.screenshot({ path: `test-results/mkt-email-${info.project.name}.png` });
  await page.getByRole('radio', { name: 'Computer' }).click();
  await page.screenshot({ path: `test-results/mkt-email-computer-${info.project.name}.png` });

  await page.getByRole('tab', { name: 'Reports' }).click();
  await expect(page.getByRole('region', { name: 'Daily report' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Weekly report' })).toBeVisible();
  await page.screenshot({ path: `test-results/mkt-reports-${info.project.name}.png` });

  // Nothing wider than the screen.
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  expect(problems).toEqual([]);
});
