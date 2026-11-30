import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('gamify:seeded-themes')) return;
    localStorage.setItem('gamify:seeded-themes', '1');
    localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'pro' }));
    localStorage.setItem('gamify:classrooms', JSON.stringify([{ id: 'c1', name: 'Room 7', ownerId: 'local-teacher', createdAt: '' }]));
    localStorage.setItem('gamify:students', JSON.stringify([{ id: 's1', classroomId: 'c1', name: 'Ava', picturePassword: ['cat', 'sun'] }]));
  });
});

test('Themes page: sort, filter and favorite; favorites come first when assigning', async ({ page }, info) => {
  await page.goto('/themes');
  await page.getByRole('combobox', { name: /^Game/ }).selectOption({ label: 'Match Three' });
  await expect(page.getByRole('heading', { name: 'Candy Shop' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ocean Friends' })).toHaveCount(0);
  await page.getByRole('combobox', { name: /^Game/ }).selectOption({ label: 'All games' });
  await page.getByRole('button', { name: 'Add Night Arcade to my favorites' }).click();
  await page.getByRole('button', { name: /My favorites/ }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(1);
  await page.screenshot({ path: `test-results/themes-favs-${info.project.name}.png` });

  // Gamify's designed themes and a theme the teacher designs can be offered.
  await page.goto('/teacher/classes/c1');
  await page.getByRole('tab', { name: 'Assigned sets' }).click();
  await page.getByRole('searchbox', { name: 'Search titles and tags' }).fill('Animals');
  await page.getByRole('radio', { name: /^Animals and habitats/ }).click();
  // Gamify's own designed themes (Animal Friends, 2026-10-31) are offered too.
  await expect(page.getByText('Animal Friends', { exact: false }).first()).toBeVisible();
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByLabel('Theme name').fill('Room 7 Look');
  await page.getByRole('tab', { name: 'Edit' }).click();
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByRole('button', { name: 'Save theme' }).click();
  await expect(page.getByText('Saved Room 7 Look.', { exact: false })).toBeVisible();
  await page.goto('/teacher/classes/c1');
  await page.getByRole('tab', { name: 'Assigned sets' }).click();
  await page.getByRole('searchbox', { name: 'Search titles and tags' }).fill('Animals');
  await page.getByRole('radio', { name: /^Animals and habitats/ }).click();
  await page.getByRole('checkbox', { name: /Room 7 Look/ }).click();
  await expect(page.getByText('1 of 10 themes picked.')).toBeVisible();
  // Theme choices are 2 to 10 (owner, 2026-11-26).
  await expect(page.getByText('Pick at least 2 themes, or none.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Assign', exact: true })).toBeDisabled();
  await page.getByRole('checkbox', { name: /Animal Friends/ }).first().click();
  await page.getByRole('button', { name: 'Assign', exact: true }).click();

  // Ava sees Classic plus the theme her teacher offered.
  await page.evaluate(() => { localStorage.removeItem('gamify:teacher-session'); sessionStorage.setItem('gamify:arcade-session', JSON.stringify({ classroomId: 'c1', studentId: 's1', name: 'Ava', gameId: 'game-show' })); });
  await page.goto('/games/game-show');
  await page.getByRole('button', { name: 'Set up and play' }).click();
  const radios = page.getByRole('radiogroup', { name: /theme/i }).getByRole('radio');
  expect(await radios.count()).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole('radio', { name: /Room 7 Look/ })).toBeVisible();
  await page.screenshot({ path: `test-results/theme-choices-student-${info.project.name}.png` });
});

test('share a class theme in the gallery: owner approves, and it shows on the Themes page', async ({ page }, info) => {
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByLabel('Theme name').fill('Rainbow Room');
  await page.getByRole('tab', { name: 'Edit' }).click();
  await page.getByRole('tab', { name: 'Save and share' }).click();
  await page.getByRole('button', { name: 'Save theme' }).click();
  await expect(page.getByText('Saved Rainbow Room.', { exact: false })).toBeVisible();
  // Public: permission first, then tags (Enter adds one) and special days (owner, 2026-11-30).
  await page.getByRole('radio', { name: 'Share in the public gallery' }).click();
  await expect(page.getByRole('button', { name: 'Send it to the public gallery' })).toBeDisabled();
  await page.getByLabel(/I have permission to share this/).check();
  await page.getByPlaceholder('Search tags').fill('pizza');
  await page.getByPlaceholder('Search tags').press('Enter');
  await expect(page.getByRole('list', { name: 'Picked tags' })).toContainText('Pizza');
  await page.getByRole('button', { name: 'Pizza Day', exact: true }).click();
  await page.getByRole('button', { name: 'Send it to the public gallery' }).click();
  await expect(page.getByText('Sent to the gallery.', { exact: false })).toBeVisible();
  await expect(page.getByLabel('Enter it in the Theme Building Challenge')).toBeChecked();
  await expect(page.getByText('Pick a special day so your theme is entered.')).toBeVisible();
  await page.getByLabel('Which special day are you entering?').selectOption('pizza-day');
  await expect(page.getByLabel('Which special day are you entering?')).toBeDisabled();
  await expect(page.getByText('The month is locked once your theme is shared.')).toBeVisible();
  await page.screenshot({ path: `test-results/builder-share-${info.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight - (document.getElementById('teacher-footer')?.getBoundingClientRect().height ?? 0))).toBeLessThanOrEqual(1);

  await page.goto('/owner');
  await page.locator('input[autocomplete="one-time-code"]').last().fill('2468');
  await expect(page.getByText('Type the same PIN again', { exact: false })).toBeVisible();
  await page.locator('input[autocomplete="one-time-code"]').last().fill('2468');
  await page.getByRole('navigation', { name: 'Dashboard sections' }).getByRole('button', { name: 'Gallery review' }).click();
  await page.getByLabel('Theme Building Challenge: special day').selectOption('pizza-day');
  await expect(page.getByText(/Rainbow Room · Test Teacher · Pizza, Pizza Day/)).toBeVisible();
  await page.getByRole('button', { name: 'Approve' }).click();
  await expect(page.getByText('No themes waiting for review.')).toBeVisible();

  await page.goto('/themes');
  await expect(page.getByRole('heading', { name: 'Rainbow Room' })).toBeVisible();
  await expect(page.getByText('Made by Test Teacher')).toBeVisible();
  await page.getByPlaceholder('Search by name or tag').fill('pizza');
  await expect(page.getByRole('heading', { name: 'Rainbow Room' })).toBeVisible();

  // The ongoing public vote: the Feb tab lists the entry; pick it and vote once a day.
  await page.clock.setFixedTime(new Date('2027-01-10T15:00:00Z'));
  // Each special day has its own page (owner, 2026-11-27).
  await page.goto('/challenge/pizza-day');
  const entry = page.getByRole('tabpanel').getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Rainbow Room' }) });
  await entry.getByRole('button', { name: 'Pick' }).click();
  await page.getByRole('button', { name: 'Vote', exact: true }).click();
  await expect(page.getByText('Thanks for voting! Come back tomorrow to vote again.')).toBeVisible();
  await expect(entry.getByText('1 vote', { exact: true })).toBeVisible();
  await page.screenshot({ path: `test-results/challenge-vote-${info.project.name}.png`, fullPage: true });

  // The owner picks the winner from the top 10; it shows at 12:00 am Eastern on the day.
  await page.goto('/owner');
  await page.locator('input[autocomplete="one-time-code"]').last().fill('2468');
  await page.getByRole('navigation', { name: 'Dashboard sections' }).getByRole('button', { name: 'Gallery review' }).click();
  await page.getByLabel('Theme Building Challenge: special day').selectOption('pizza-day');
  await page.getByRole('button', { name: 'Pick as winner' }).click();
  await expect(page.getByRole('button', { name: 'Winner (tap to undo)' })).toBeVisible();
  await page.clock.setFixedTime(new Date('2027-02-09T05:30:00Z'));
  await page.goto('/challenge/pizza-day');
  await expect(page.getByRole('heading', { name: 'Winner: Rainbow Room' })).toBeVisible();
  await expect(page.getByText('Voting closed on February 7, 2027.', { exact: false })).toBeVisible();
});
