import { expect, type Locator, type Page } from '@playwright/test';
import { LIBRARY } from '../src/data/library';

const answers = new Map(LIBRARY.flatMap((s) => s.questions.map((q) => [q.prompt.trim(), q.choices[q.correctIndex]] as const)));

// Taps an answer on the big team question: the right one, or a wrong one.
export async function answerShare(page: Page, right = true) {
  await startTurn(page);
  await answerOpen(page, right);
}

// Answers the solo question card (QuestionScreen, used by useAsk) on this page:
// the right answer or a wrong one. There is no read-first countdown (owner,
// 2026-12-04): the answer's message plays, then Continue shows, and the game
// goes on only when Continue is tapped. A miss's message waits for a tap on it
// first (teacher, 2026-12-04), the same flow as the team question.
export async function answerSolo(page: Page, right = true) {
  await expect(page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first()).toBeVisible({ timeout: 10_000 });
  await answerOpen(page, right);
}

// The question card that is up now: tap an answer, then tap through to Continue.
async function answerOpen(page: Page, right: boolean) {
  const card = page.getByRole('dialog').filter({ has: page.getByRole('button', { name: /^[A-D] / }) }).last();
  const prompt = (await card.getByRole('heading', { level: 2 }).first().innerText()).trim();
  const answer = answers.get(prompt);
  if (answer === undefined) throw new Error(`No answer known for the question "${prompt}"`);
  const buttons = card.getByRole('button', { name: /^[A-D] / });
  const labels = (await buttons.allInnerTexts()).map((l) => l.trim());
  const correct = labels.findIndex((l) => l.endsWith(answer));
  expect(correct, `the right answer "${answer}" is on the card`).toBeGreaterThanOrEqual(0);
  await buttons.nth(right ? correct : (correct + 1) % labels.length).click();
  // The answer stays up until it is tapped (teacher, 2026-11-24). A miss
  // message goes away when it is tapped (its hidden Continue), then the real
  // Continue shows (teacher, 2026-12-04).
  const go = card.getByRole('button', { name: 'Continue', exact: true });
  if (!right) {
    await go.first().waitFor({ state: 'attached' });
    await go.first().dispatchEvent('click');
    // The message's hidden Continue can linger while the message fades out;
    // wait for the big one (a real tap target), not the 1px screen-reader one.
    await expect.poll(async () => (await go.count()) === 1 ? (await go.boundingBox())?.width ?? 0 : 0, { timeout: 5000 }).toBeGreaterThan(20);
  }
  await go.click();
  await expect(page.getByRole('heading', { level: 2, name: prompt, exact: true })).toHaveCount(0, { timeout: 8000 });
}

// The turn card (2026-10-31): tap to start the team's question.
export async function startTurn(page: Page) {
  const start = page.getByRole('button', { name: 'Tap to start' });
  await expect(start.or(page.getByRole('dialog').getByRole('button', { name: /^[A-D] / }).first())).toBeVisible({ timeout: 8000 });
  if (await start.isVisible()) await start.click();
}

// A teacher creates an account (email, username, password, confirm), then
// taps Start Free on the welcome screen (shown once after sign-up, unless a
// plan was picked on Pricing). `trial: false` makes it an account from before
// the 7-day Plus trial, for tests of the Free plan itself.
export async function signUpTeacher(page: Page, username = 'miss.jen', { trial = true }: { trial?: boolean } = {}) {
  await page.getByRole('tab', { name: 'Sign up' }).click();
  await page.getByLabel('Email').fill(`${username}@school.org`);
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password', { exact: true }).fill('apples123');
  await page.getByLabel('Confirm password').fill('apples123');
  await page.getByRole('button', { name: 'Create my free account' }).click();
  await page.waitForURL(/\/teacher/);
  if (page.url().includes('/teacher/welcome')) {
    await page.getByRole('button', { name: 'Start Free' }).click();
    await page.waitForURL(/\/teacher$/);
  }
  if (!trial) {
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
      delete s['trial-start'];
      localStorage.setItem('gamify:settings', JSON.stringify(s));
    });
    await page.reload();
  }
}

// Every game opens on its cover welcome screen, then the theme screen (when
// there is more than one theme); this goes past both to the setup pages.
export async function openSetup(page: Page, path: string, way?: RegExp) {
  await page.goto(path);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  // With only Classic to wear, the theme step is skipped (2026-10-31).
  const step1 = page.getByRole('heading', { name: /^Step 1 of \d+:/ });
  await expect(page.getByRole('heading', { name: 'Pick a Theme' }).or(step1)).toBeVisible();
  if (await page.getByRole('heading', { name: 'Pick a Theme' }).isVisible()) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(step1).toBeVisible();
  // Games with more than one way to play ask that first (2026-10-31). The way
  // step starts with nothing picked (2026-11-24); with no `way` given, older tests keep
  // their Share path when the game has one. The tests start from the next page.
  if (await page.getByRole('heading', { name: /^Step 1 of \d+: How will you play\?/i }).isVisible()) {
    // Nothing is picked at first (2026-11-24): a card must be tapped before Next.
    const share = page.getByRole('radio', { name: /^Share/ });
    if (way) await page.getByRole('radio', { name: way }).click();
    else if (await share.count()) await share.first().click();
    else if (await page.getByRole('radio', { name: /^Solo/ }).count()) await page.getByRole('radio', { name: /^Solo/ }).first().click();
    else await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
}

// Next through the remaining setup pages, then Play.
export async function finishSetup(page: Page) {
  for (;;) {
    const next = page.getByRole('button', { name: 'Next', exact: true });
    if (!(await next.isVisible())) break;
    // A card-choice page waits for a tap before Next (2026-11-24).
    if (await next.isDisabled()) await page.waitForTimeout(300);
    if (await next.isDisabled() && await page.getByRole('radio').count()) {
      const solo = page.getByRole('radio', { name: /^Solo/ });
      await ((await solo.count()) ? solo : page.getByRole('radio')).first().click();
    }
    await next.click();
  }
  await page.getByRole('button', { name: 'Play', exact: true }).click();
}

// THE pop card (power-ups, prizes, game messages) has no X and no OK: a tap
// anywhere closes it (owner, 2026-12-04). A tap in its first moment does not,
// so the show is seen; this waits that moment out, then taps a corner.
export async function tapAway(page: Page, card: Locator) {
  await expect(card).toBeVisible({ timeout: 15000 });
  await expect(card.getByRole('button', { name: /^(Close|OK)$/ })).toHaveCount(0);
  // Messages come one at a time (owner, 2026-12-04): a power-up card can be
  // followed by the next message, so tap until every card is gone.
  for (let n = 0; n < 6 && await card.isVisible(); n++) {
    await page.waitForTimeout(550);
    await page.mouse.click(6, page.viewportSize()!.height - 6);
    // Let a closing card finish leaving before tapping again: on a slow
    // machine a second tap during its exit lands on the next card (a turn card).
    await card.waitFor({ state: 'hidden', timeout: 1500 }).catch(() => {});
  }
  await expect(card).toBeHidden({ timeout: 4000 });
}

// Power-ups come at random after right answers; tests that count moves,
// shots or points switch them off (e2e/powerups-games.spec.ts covers them).
export async function noPowerUps(page: Page, gameId: string) {
  await page.addInitScript((id) => {
    const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
    if (!s[`setup:${id}`]) localStorage.setItem('gamify:settings', JSON.stringify({ ...s, [`setup:${id}`]: { powerUps: false } }));
  }, gameId);
}

// A game code made on this device (students join only with codes, teacher
// 2026-10-31): saved the way the Play or share dialog saves it.
export async function seedGameCode(page: Page, code: string, gameId = 'question-tracker', setId = LIBRARY[0].id) {
  await page.evaluate(({ code, gameId, setId }) => {
    const s = JSON.parse(localStorage.getItem('gamify:settings') ?? '{}');
    s['game-codes'] = [...(s['game-codes'] ?? []), { code, gameId, setId, createdAt: new Date().toISOString() }];
    localStorage.setItem('gamify:settings', JSON.stringify(s));
  }, { code, gameId, setId });
}

// A student types a game code on the join page and taps Go.
export async function joinWithCode(page: Page, code: string) {
  await page.goto('/join');
  await page.getByLabel('Game code').fill(code);
  await page.getByRole('button', { name: 'Go' }).click();
}

// Setup menus never scroll (teacher, 2026-10-31): settings that do not fit
// flow onto the next page, so Next until this one shows.
export async function showSetting(page: Page, target: Locator) {
  for (let k = 0; k < 8; k++) {
    // A page can take a moment to lay out after Next; give it that moment.
    if (await target.first().waitFor({ state: 'visible', timeout: 700 }).then(() => true, () => false)) return;
    const next = page.getByRole('button', { name: 'Next', exact: true });
    if (!(await next.isVisible())) break;
    // A card-choice page waits for a tap before Next (2026-11-24).
    if (await next.isDisabled()) await page.waitForTimeout(300);
    if (await next.isDisabled() && await page.getByRole('radio').count()) {
      const solo = page.getByRole('radio', { name: /^Solo/ });
      await ((await solo.count()) ? solo : page.getByRole('radio')).first().click();
    }
    await next.click();
  }
  await expect(target.first()).toBeVisible();
}

// The Theme Builder's Edit tab has no piece search (teacher, 2026-12-04):
// page forward until the wanted control shows.
export async function showPiece(page: Page, target: Locator) {
  for (let k = 0; k < 12 && !(await target.first().isVisible()); k++) {
    const next = page.getByRole('button', { name: 'Next page', exact: true });
    if (!(await next.isEnabled())) break;
    await next.click();
  }
}

// Gives every piece and power-up on the Edit tab its own picture, page by
// page (a public theme needs them all, owner 2026-12-05). Starts on page 1.
export async function fillEveryPiece(page: Page) {
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!; x.fillStyle = '#7fd1ae'; x.beginPath(); x.arc(32, 32, 26, 0, Math.PI * 2); x.fill(); return c.toDataURL('image/png').split(',')[1]; });
  const file = { name: 'piece.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') };
  const prev = page.getByRole('button', { name: 'Previous page', exact: true });
  const next = page.getByRole('button', { name: 'Next page', exact: true });
  // Cards can move between pages as the panel measures itself, so go over
  // every page until a whole pass finds nothing left to add.
  for (let pass = 0; pass < 4; pass++) {
    while (await prev.isVisible() && await prev.isEnabled()) await prev.click();
    let added = 0;
    for (let k = 0; k < 16; k++) {
      const empty = page.locator('input[type=file]').locator('xpath=..').filter({ hasNot: page.getByLabel('Added', { exact: true }) });
      for (let tries = 0; tries < 40 && await empty.count(); tries++) {
        const before = await empty.count();
        // A card can move to another page as the panel measures itself; try again then.
        const ok = await empty.first().locator('input[type=file]').setInputFiles(file, { timeout: 3000 }).then(() => true, () => false);
        if (!ok) continue;
        // The filled card may jump to another page, so count the empty cards
        // left here, not the Added marks (the next pass picks up any misses).
        if (await expect.poll(() => empty.count(), { timeout: 5000 }).toBeLessThan(before).then(() => true, () => false)) added++;
      }
      if (!(await next.isVisible()) || !(await next.isEnabled())) break;
      if (!(await next.click({ timeout: 3000 }).then(() => true, () => false))) break;
    }
    if (!added) return;
  }
}
