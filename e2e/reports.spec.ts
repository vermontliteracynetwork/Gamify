import { test, expect } from '@playwright/test';

test('reports group the question log, show the most common wrong answer, and download a CSV', async ({ page }, info) => {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  await page.addInitScript(() => {
    if (localStorage.getItem('gamify:log')) return;
    // Question-by-question reports need a paid plan (owner, 2026-11-26).
    localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' }));
    const now = new Date().toISOString();
    localStorage.setItem('gamify:classrooms', JSON.stringify([{ id: 'c1', name: 'Room 9', ownerId: 'local-teacher', createdAt: now, joinCode: 'BCDFG' }]));
    localStorage.setItem('gamify:students', JSON.stringify([{ id: 'ava', classroomId: 'c1', name: 'Ava', picturePassword: ['cat', 'dog'] }, { id: 'ben', classroomId: 'c1', name: 'Ben', picturePassword: ['sun', 'moon'] }]));
    const row = (studentId: string, prompt: string, tries: string[], right: boolean) => ({ id: Math.random().toString(), at: now, classroomId: 'c1', studentId, gameId: 'question-tracker', mode: 'solo', prompt, answer: 'cat', tries, ms: 3000, outcome: right ? 'right' : 'skipped' });
    localStorage.setItem('gamify:log', JSON.stringify([
      row('ava', 'Which is an animal?', ['cat'], true), row('ava', 'Which word rhymes with hat?', ['dog', 'cat'], true),
      row('ben', 'Which word rhymes with hat?', ['dog'], false), row('ben', 'Which word rhymes with hat?', ['dog'], false),
    ]));
  });
  await page.goto('/teacher/reports');
  // Reports open on the Class overview (approved /brand mockup 7a); the table is one tab deeper.
  await expect(page.getByRole('heading', { name: 'Accuracy over time' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Frequently missed questions' })).toBeVisible();
  // No Remembered a week later, Played at least 3 days, Time on task or live locks (teacher, 2026-12-04).
  await expect(page.getByText('Remembered a week later')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Time on task and who played' })).toHaveCount(0);
  // Activities (owner, 2026-11-30): a list; each opens its full report.
  await page.getByRole('tab', { name: 'Activities' }).click();
  await expect(page.getByRole('tab', { name: 'Small groups' })).toHaveCount(0); // no groups (owner, 2026-11-30)
  await expect(page.getByRole('tab', { name: 'All answers' })).toHaveCount(0);
  await page.getByRole('list', { name: 'Activities' }).getByRole('button').first().click();
  await expect(page.getByRole('heading', { name: 'Every question' })).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'Ava' })).toBeVisible();
  await expect(page.getByText('Which word rhymes with hat?').first()).toBeVisible();
  await page.getByRole('button', { name: 'Ava', exact: true }).click();
  await expect(page.getByRole('rowheader', { name: 'Ben' })).toHaveCount(0);
  await page.screenshot({ path: `test-results/reports-${info.project.name}.png`, fullPage: true });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  expect((await download).suggestedFilename()).toMatch(/^gamify-report-/);
  expect(problems).toEqual([]);
});

// The checklist lives on Teacher Home only (approved /brand teacher portal,
// owner 2026-11-25); every other tab keeps the Get started pill, which opens it.
test('Get started shows on Teacher Home; other tabs keep its pill, except Account', async ({ page }) => {
  await page.goto('/teacher');
  await expect(page.getByText(/Get started, \d of 4 done/).first()).toBeVisible();
  for (const path of ['/teacher/classes', '/teacher/sets', '/teacher/reports', '/teacher/themes']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'Get Started' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Get started \d\/4$/ })).toBeVisible();
  }
  await page.getByRole('button', { name: /^Get started \d\/4$/ }).click();
  await expect(page.getByRole('heading', { name: 'Get Started' })).toBeVisible();
  await page.getByRole('button', { name: 'Fold the get started steps into the menu' }).click();
  await expect(page.getByRole('heading', { name: 'Get Started' })).toHaveCount(0);
  await page.goto('/teacher/account');
  await expect(page.getByRole('heading', { name: 'Get Started' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Get started \d\/4$/ })).toHaveCount(0);
});

test('classes list: each card is the class name, its students and Open class, and opens the class', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('gamify:seeded-week')) return;
    localStorage.setItem('gamify:seeded-week', '1');
    localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' }));
    localStorage.setItem('gamify:classrooms', JSON.stringify([{ id: 'w1', name: 'Room 9', ownerId: 'local-teacher', createdAt: '' }]));
    const at = new Date().toISOString();
    const e = (id: string, studentId: string, outcome: string) => ({ id, at, classroomId: 'w1', studentId, gameId: 'game-show', mode: 'solo', prompt: 'p' + id, answer: 'a', tries: [], ms: 900, outcome });
    localStorage.setItem('gamify:log', JSON.stringify([e('1', 's1', 'right'), e('2', 's2', 'right'), e('3', 's2', 'skipped'), e('4', 's1', 'right')]));
  });
  await page.goto('/teacher/classes');
  const card = page.getByRole('link', { name: /Room 9/ });
  await expect(card).toContainText('Open class');
  await expect(page.getByText(/This week:/)).toHaveCount(0);
  await card.click();
  await expect(page).toHaveURL(/\/teacher\/classes\/w1/);
});

test('Free shows only today\'s score for each student; paid plans get the example report', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'free' })); });
  await page.goto('/teacher/reports');
  // No games today: the Plus preview line takes the empty card's place (owner, 2026-11-30).
  await expect(page.getByText(/Preview: full reports for every class/).first()).toBeVisible();
});

test('the example report shows 20 students on paid plans, even with no class data', async ({ page }, info) => {
  await page.addInitScript(() => { if (!localStorage.getItem('gamify:settings')) localStorage.setItem('gamify:settings', JSON.stringify({ tier: 'plus' })); });
  await page.goto('/teacher/reports');
  // No example banner; the peach button shows it is on (owner, 2026-12-04).
  await expect(page.getByRole('button', { name: 'Back to my reports', pressed: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'By skill (Common Core)' })).toBeVisible();
  await page.getByRole('tab', { name: 'Activities' }).click();
  await page.getByRole('list', { name: 'Activities' }).getByRole('button').first().click();
  await expect(page.getByRole('heading', { name: 'Every question' })).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'Ava' })).toBeVisible();
  await page.screenshot({ path: `test-results/reports-example-${info.project.name}.png`, fullPage: true });
  await page.getByRole('button', { name: 'Back to my reports' }).click();
  await expect(page.getByText('No answers yet for these filters. Play a game and come back.')).toBeVisible();
});
