import { test, expect } from '@playwright/test';
import { LIBRARY } from '../src/data/library';
import { answerSolo, finishSetup, openSetup } from './setup';

const answers = new Map(LIBRARY.flatMap((s) => s.questions.map((q) => [q.prompt, q.choices[q.correctIndex]] as const)));

test('Question Tracker plays start to finish through the shared engine', async ({ page }, info) => {
  test.setTimeout(120_000);
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  // Level up for right, boing for wrong (teacher, 2026-11-05, 2026-11-23).
  const sounds = new Set<string>();
  page.on('response', (r) => { const m = r.url().match(/sounds\/answers\/([\w-]+)\.mp3/); if (m && r.ok()) sounds.add(m[1]); });

  await openSetup(page, '/games/question-tracker');
  await page.getByRole('searchbox', { name: 'Search titles and tags' }).fill('Animals');
  await page.getByRole('radio', { name: /^Animals and habitats/ }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('slider', { name: 'Questions' }).fill('5');
  await finishSetup(page);

  // No read-first countdown (owner, 2026-12-04): the answers can be tapped at once.
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: /^[A-D] / }).first()).toBeVisible();
  await expect(dialog.getByText('Read the question')).toHaveCount(0);
  await page.screenshot({ path: `test-results/question-first-${info.project.name}.png` });
  const go = dialog.getByRole('button', { name: 'Continue', exact: true });

  // Miss once on purpose: the message waits for a tap, then Continue.
  {
    const prompt = (await dialog.getByRole('heading', { level: 2 }).innerText()).trim();
    const buttons = dialog.getByRole('button', { name: /^[A-D] / });
    const labels = await buttons.allInnerTexts();
    const rightIdx = labels.findIndex((l) => l.trim().endsWith(answers.get(prompt)!));
    await buttons.nth(rightIdx === 0 ? 1 : 0).click();
    // The message on screen (the screen reader line keeps its own copy in the status).
    const miss = dialog.getByLabel('Not this one. Here comes a new question.');
    // A small bobbing hand under it shows a pre-reader to tap (no words).
    await expect(dialog.getByTestId('tap-cue')).toBeVisible();
    await expect(miss).toBeVisible();
    await page.screenshot({ path: `test-results/question-miss-${info.project.name}.png` });
    // It stays until tapped: no timer moves the game on.
    await page.waitForTimeout(2500);
    await expect(miss).toBeVisible();
    await miss.click();
    await expect(miss).toHaveCount(0);
    await expect(dialog.getByTestId('tap-cue')).toHaveCount(0);
    await expect(go).toBeVisible();
    await expect(dialog.getByRole('heading', { level: 2, name: prompt, exact: true })).toBeVisible();
    await go.click();
    await expect(dialog.getByRole('heading', { level: 2, name: prompt, exact: true })).toHaveCount(0);
  }

  // Then answer right 5 times: the message plays, then Continue goes on.
  for (let rights = 1; rights <= 5; rights++) {
    const prompt = (await dialog.getByRole('heading', { level: 2 }).innerText()).trim();
    const buttons = dialog.getByRole('button', { name: /^[A-D] / });
    const labels = await buttons.allInnerTexts();
    await buttons.nth(labels.findIndex((l) => l.trim().endsWith(answers.get(prompt)!))).click();
    await expect(dialog.getByLabel('You got it!')).toBeVisible();
    // A right answer's message needs no tap: no hand under it.
    await expect(dialog.getByTestId('tap-cue')).toHaveCount(0);
    await expect(go).toBeVisible({ timeout: 4000 });
    await expect(dialog.getByLabel('You got it!')).toHaveCount(0);
    if (rights === 1) {
      // Continue waits for the tap.
      await page.waitForTimeout(1500);
      await expect(dialog.getByRole('heading', { level: 2, name: prompt, exact: true })).toBeVisible();
    }
    await go.click();
    if (rights === 3 && info.project.name === 'ipad-portrait') {
      // Frame check: the new star pops in and the sky's items slowly turn.
      for (let f = 0; f < 6; f++) { await page.screenshot({ path: `test-results/sky-frame-${f}.png` }); await page.waitForTimeout(120); }
    }
    if (rights < 5) await expect(dialog.getByRole('heading', { level: 2, name: prompt, exact: true })).toHaveCount(0, { timeout: 4000 });
  }

  await expect(page.getByText('You caught 5 stars!')).toBeVisible({ timeout: 5000 });
  expect([...sounds].sort()).toEqual(['boing', 'level-up']);
  await page.screenshot({ path: `test-results/sky-end-${info.project.name}.png` });
  // Results: four buttons; Review walks through the missed question full screen.
  const results = page.getByRole('dialog', { name: 'You caught 5 stars!' });
  for (const b of [/^Play again/, /^New game/, /Rate game/]) await expect(results.getByRole(b.source.includes('New') ? 'link' : 'button', { name: b })).toBeVisible();
  await page.screenshot({ path: `test-results/results-${info.project.name}.png` });
  await results.getByRole('button', { name: 'Review (1 missed)' }).click();
  const review = page.getByRole('dialog', { name: "Let's Review" });
  await expect(review.getByText('Read it together.', { exact: false })).toBeVisible();
  await review.getByRole('button', { name: 'Show the answer' }).click();
  await expect(review.getByText(/^Right answer:/)).toBeVisible();
  await page.screenshot({ path: `test-results/review-${info.project.name}.png` });
  await review.getByRole('button', { name: 'Done' }).click();
  await expect(review).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('settings panel opens from the gear and changes text size', async ({ page }, info) => {
  await page.goto('/games/question-tracker');
  await page.getByRole('button', { name: 'Settings' }).click();
  const panel = page.getByRole('dialog', { name: 'Settings' });
  await expect(panel).toBeVisible();
  await panel.getByRole('tab', { name: 'Reading' }).click();
  await panel.getByRole('radiogroup', { name: 'Text size' }).getByRole('radio', { name: 'Larger' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'larger');
  await panel.getByRole('tab', { name: 'Calm' }).click();
  await panel.getByRole('switch', { name: 'Calm mode' }).click();
  await panel.getByRole('tab', { name: 'Sound' }).click();
  // Off, Low, Medium, High (owner, 2026-12-05).
  await panel.getByLabel('Sound effects').fill('3');
  await expect(panel.getByText('High', { exact: true }).first()).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'still');
  await page.screenshot({ path: `test-results/settings-${info.project.name}.png` });
  // Quiet room: one tap for soft effects so the class hears the teacher.
  await panel.getByRole('tab', { name: 'Quick' }).click();
  await panel.getByRole('button', { name: 'Quiet room' }).click();
  await panel.getByRole('tab', { name: 'Sound' }).click();
  await expect(panel.getByLabel('Sound effects')).toHaveValue('1');
  await panel.getByRole('tab', { name: 'Tell us' }).click();
  await panel.getByRole('radio', { name: 'An idea to make it better' }).click();
  await panel.getByLabel('Tell us more (optional)').fill('More space games please');
  await panel.getByRole('button', { name: 'Send' }).click();
  await expect(panel.getByText('Thank you! We read every message.')).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'larger');
});

// Question Tracker has no question background (owner, 2026-12-05): the night
// sky shows behind the question, the stars caught frame the card without
// going under it, and the hint lightbulb is never over the question.
test('Question Tracker: the question sits on the sky, framed by the stars, never the hint', async ({ page }, info) => {
  test.setTimeout(120_000);
  await openSetup(page, '/games/question-tracker');
  await page.getByRole('searchbox', { name: 'Search titles and tags' }).fill('Animals');
  await page.getByRole('radio', { name: /^Animals and habitats/ }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('slider', { name: 'Questions' }).fill('12');
  await finishSetup(page);
  const dialog = page.getByRole('dialog');
  for (let n = 0; n < 11; n++) await answerSolo(page);
  await expect(dialog.getByRole('heading', { level: 2 })).toBeVisible();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `test-results/sky-${info.project.name}.png` });
  // No question background: the sky shows behind the card.
  const ground = await dialog.first().evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(ground).toMatch(/rgba\(\d+, \d+, \d+, 0\)|transparent/);
  // The lightbulb is under the question background, never over it.
  const hint = page.getByRole('button', { name: 'Tips' });
  const covered = await hint.evaluate((el) => { const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !el.contains(top); });
  expect(covered).toBe(true);
  // Every star caught is still in the sky behind it.
  const stars = page.locator('[role=img] > span svg, [role=img] > span img');
  expect(await stars.count()).toBe(11);
  // None of them is under the question card.
  const card = await dialog.locator('.q-card').first().boundingBox();
  if (card) for (const b of await stars.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }))) {
    expect(b.x > card.x && b.x < card.x + card.width && b.y > card.y && b.y < card.y + card.height).toBe(false);
  }
});
