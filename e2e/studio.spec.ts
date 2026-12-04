import { showPiece } from './setup';
import { test, expect } from '@playwright/test';

// The drawing studio in the Theme Builder: brush, fill bucket, a searched
// sticker, then the drawing becomes the piece's picture.
test('Theme Builder studio: draw, fill, sticker search, use the picture', async ({ page }, info) => {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Edit' }).click();
  await showPiece(page, page.getByRole('button', { name: /^Draw the Question background/ }));
  await page.getByRole('button', { name: /^Draw the Question background/ }).click();
  const studio = page.getByRole('dialog', { name: 'Draw: Question background' });
  await expect(studio).toBeVisible();
  const canvas = studio.getByLabel(/^Drawing of the Question background/);
  const box = (await canvas.boundingBox())!;
  const at = (fx: number, fy: number) => [box.x + box.width * fx, box.y + box.height * fy] as const;

  // A crayon circle, then fill inside it.
  await studio.getByRole('radio', { name: 'Crayon' }).click();
  await page.mouse.move(...at(0.5, 0.2));
  await page.mouse.down();
  for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2; await page.mouse.move(...at(0.5 + Math.sin(a) * 0.3, 0.5 - Math.cos(a) * 0.3)); }
  await page.mouse.up();
  await studio.getByRole('button', { name: '#fdd835', exact: true }).click();
  await studio.getByRole('radio', { name: 'Fill' }).click();
  await page.mouse.click(...at(0.5, 0.5));
  // A sticker found by search.
  await studio.getByRole('button', { name: '#000000', exact: true }).click();
  await studio.getByRole('radio', { name: 'Stickers' }).click();
  await studio.getByLabel('Search stickers').fill('crown');
  await studio.getByRole('button', { name: 'crown', exact: true }).click();
  await page.mouse.click(...at(0.5, 0.45));
  // The sticker is a piece: chosen, with handles; drag it, then add words.
  const crown = studio.getByRole('button', { name: 'Move crown' });
  await expect(crown).toHaveAttribute('aria-pressed', 'true');
  const c0 = (await crown.boundingBox())!;
  await page.mouse.move(c0.x + c0.width / 2, c0.y + c0.height / 2);
  await page.mouse.down();
  await page.mouse.move(c0.x + c0.width / 2 + 40, c0.y + c0.height / 2 - 30, { steps: 5 });
  await page.mouse.up();
  const c1 = (await crown.boundingBox())!;
  expect(c1.x).toBeGreaterThan(c0.x + 20);
  // Dragged near the middle, it snaps to the exact center.
  const cv = (await studio.getByLabel(/^Drawing of the Question background/).boundingBox())!;
  await page.mouse.move(c1.x + c1.width / 2, c1.y + c1.height / 2);
  await page.mouse.down();
  await page.mouse.move(cv.x + cv.width / 2 + 3, cv.y + cv.height / 2 - 4, { steps: 6 });
  await page.mouse.up();
  const c2 = (await crown.boundingBox())!;
  expect(Math.abs(c2.x + c2.width / 2 - (cv.x + cv.width / 2))).toBeLessThan(2);
  await studio.getByRole('radio', { name: 'Words' }).click();
  await page.mouse.click(...at(0.5, 0.8));
  await studio.getByLabel('Words', { exact: true }).fill('Champs');
  await expect(studio.getByRole('button', { name: 'Move Champs' })).toBeVisible();
  await studio.getByLabel('Search stickers').fill('');
  await studio.getByRole('radio', { name: 'Animals' }).click();
  await expect(studio.getByRole('button', { name: 'cat', exact: true })).toBeVisible();
  await expect(studio.getByRole('button', { name: 'pizza', exact: true })).toHaveCount(0);
  await page.screenshot({ path: `test-results/studio-${info.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight - (document.getElementById('teacher-footer')?.getBoundingClientRect().height ?? 0))).toBeLessThanOrEqual(1);
  // Undo and redo the sticker.
  await studio.getByRole('button', { name: 'Undo' }).click();
  await studio.getByRole('button', { name: 'Redo' }).click();
  await studio.getByRole('button', { name: 'Use this picture' }).click();
  await expect(studio).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Add a picture for Question background' }).locator('img')).toHaveCount(1);
  expect(problems).toEqual([]);
});

// Teacher pages have a footer; the full-screen Theme Builder editor has none (teacher, 2026-10-31).
// (The Big screen design was removed by the owner, 2026-11-25.)
test('teacher pages have a footer', async ({ page }) => {
  await page.goto('/teacher/sets');
  await expect(page.getByRole('contentinfo')).toContainText('Help');
});

test('studio: drag a sticker from the shelf onto the picture', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'mouse drag; iPads tap to place');
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Edit' }).click();
  await showPiece(page, page.getByRole('button', { name: /^Draw the Question background/ }));
  await page.getByRole('button', { name: /^Draw the Question background/ }).click();
  const studio = page.getByRole('dialog', { name: 'Draw: Question background' });
  await studio.getByRole('radio', { name: 'Stickers' }).click();
  await studio.getByRole('button', { name: 'rocket', exact: true }).dragTo(studio.getByLabel(/^Drawing of the Question background/));
  await expect(studio.getByRole('button', { name: 'Move rocket' })).toBeVisible();
});

test('studio: flip a piece, and a warning for words that are hard to read', async ({ page }) => {
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Edit' }).click();
  await showPiece(page, page.getByRole('button', { name: /^Draw the Question background/ }));
  await page.getByRole('button', { name: /^Draw the Question background/ }).click();
  const studio = page.getByRole('dialog', { name: 'Draw: Question background' });
  const box = (await studio.getByLabel(/^Drawing of the Question background/).boundingBox())!;
  // Fill the whole picture yellow, then yellow words on it.
  await studio.getByRole('button', { name: '#fdd835', exact: true }).click();
  await studio.getByRole('radio', { name: 'Fill' }).click();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await studio.getByRole('radio', { name: 'Words' }).click();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await studio.getByRole('button', { name: 'Flip' }).click();
  expect(await studio.getByRole('button', { name: 'Move Hello!' }).getAttribute('style')).toContain('scaleX(-1)');
  await studio.getByRole('button', { name: 'Use this picture' }).click();
  await expect(studio.getByRole('alert')).toContainText('hard to read');
  await studio.getByRole('button', { name: '#000000', exact: true }).click();
  await studio.getByRole('button', { name: 'Use this picture' }).click();
  await expect(studio).toHaveCount(0);
});

// Two colors (teacher, 2026-10-31): the main color fills a shape, the second
// color is its outline; outlines change width or go away; a made color joins
// the list after the rainbow button.
test('studio: two colors, shape outlines, and a made color joins the list', async ({ page }, info) => {
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Edit' }).click();
  await showPiece(page, page.getByRole('button', { name: /^Draw the Question background/ }));
  await page.getByRole('button', { name: /^Draw the Question background/ }).click();
  const studio = page.getByRole('dialog', { name: 'Draw: Question background' });
  const box = (await studio.getByLabel(/^Drawing of the Question background/).boundingBox())!;
  await studio.getByRole('button', { name: '#fdd835', exact: true }).click();
  await studio.getByRole('button', { name: /^Second color/ }).click();
  await studio.getByRole('button', { name: '#e53935', exact: true }).click();
  await studio.getByRole('button', { name: /^Main color #fdd835/ }).click();
  await studio.getByRole('radio', { name: 'Shapes' }).click();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const shape = studio.getByRole('button', { name: /^Move / }).last();
  const img = shape.locator('img');
  expect(decodeURIComponent((await img.getAttribute('src')) ?? '')).toContain('stroke="#e53935"');
  await studio.getByRole('button', { name: 'Remove the outline' }).click();
  await expect(studio.getByText('No outline')).toBeVisible();
  expect(decodeURIComponent((await img.getAttribute('src')) ?? '')).toContain('stroke="none"');
  await studio.getByRole('button', { name: 'Swap the two colors' }).click();
  await expect(studio.getByRole('button', { name: /^Main color #e53935/ })).toBeVisible();
  // A made color: the rainbow button opens the color picker; the new color joins the list.
  await studio.locator('input[type=color]').evaluate((el: HTMLInputElement) => { el.value = '#123456'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect(studio.getByRole('button', { name: '#123456', exact: true })).toBeVisible();
  await expect(studio.getByRole('button', { name: 'Make a color' })).toBeVisible();
  if (info.project.name === 'laptop') await page.screenshot({ path: 'test-results/studio-colors.png' });
});

// Restore brings back what the eraser took off the last upload, Start over
// returns to that upload, and a new upload is what the studio opens with
// (teacher, 2026-11-02).
test('Theme Builder studio: Restore brush and Start over use the last upload', async ({ page }, info) => {
  test.skip(info.project.name === 'ipad-portrait', 'canvas pixel check; two sizes are enough');
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/teacher/themes/game-show');
  await page.getByRole('tab', { name: 'Edit' }).click();
  const png = async (color: string, plain = false) => Buffer.from(await page.evaluate(([c, flat]) => {
    const k = document.createElement('canvas'); k.width = 800; k.height = 600;
    const x = k.getContext('2d')!; x.fillStyle = '#ffffff'; x.fillRect(0, 0, 800, 600);
    if (flat) { x.fillStyle = c; x.fillRect(0, 0, 800, 600); } else { x.fillStyle = c; x.strokeStyle = '#111111'; x.lineWidth = 12; x.fillRect(60, 60, 680, 480); x.strokeRect(60, 60, 680, 480); }
    return k.toDataURL('image/png').split(',')[1];
  }, [color, plain] as const), 'base64');
  const upload = async (color: string, plain = false) => {
    await showPiece(page, page.getByRole('button', { name: 'Add a picture for Question background' }));
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Add a picture for Question background' }).click();
    await (await chooser).setFiles({ name: `${color.slice(1)}.png`, mimeType: 'image/png', buffer: await png(color, plain) });
  };
  const thumb = page.getByRole('button', { name: 'Add a picture for Question background' }).locator('img');
  const center = () => thumb.evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(img, 0, 0);
    return Array.from(x.getImageData(c.width >> 1, c.height >> 1, 1, 1).data.slice(0, 3));
  });
  const studio = page.getByRole('dialog', { name: 'Draw: Question background' });
  const rub = async (tool: string) => {
    await studio.getByRole('radio', { name: tool }).click();
    const box = (await studio.getByLabel(/^Drawing of the Question background/).boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5, { steps: 8 });
    await page.mouse.up();
  };
  const isRed = (p: number[]) => p[0] > 200 && p[1] < 60 && p[2] < 60;
  const isWhite = (p: number[]) => p.every((v) => v > 230);

  await upload('#e53935');
  await expect.poll(async () => isRed(await center())).toBe(true);
  // Erase across the middle: the question background is solid, so the hole turns white.
  await showPiece(page, page.getByRole('button', { name: /^Draw the Question background/ }));
  await page.getByRole('button', { name: /^Draw the Question background/ }).click();
  await rub('Eraser');
  await studio.getByRole('button', { name: 'Use this picture' }).click();
  await expect.poll(async () => isWhite(await center())).toBe(true);
  // Reopen: Restore paints the upload back.
  await showPiece(page, page.getByRole('button', { name: /^Draw the Question background/ }));
  await page.getByRole('button', { name: /^Draw the Question background/ }).click();
  await rub('Restore');
  await page.screenshot({ path: `test-results/studio-restore-${info.project.name}.png` });
  await studio.getByRole('button', { name: 'Use this picture' }).click();
  await expect.poll(async () => isRed(await center())).toBe(true);
  // Erase again, then Start over from my upload.
  await showPiece(page, page.getByRole('button', { name: /^Draw the Question background/ }));
  await page.getByRole('button', { name: /^Draw the Question background/ }).click();
  await rub('Eraser');
  await studio.getByRole('button', { name: 'Start over from my upload' }).click();
  await studio.getByRole('button', { name: 'Use this picture' }).click();
  await expect.poll(async () => isRed(await center())).toBe(true);
  // A new upload replaces everything: the studio opens with it. A digital
  // picture with no white at all keeps its colors.
  await upload('#1e88e5', true);
  await expect.poll(async () => { const p = await center(); return p[2] > 200 && p[0] < 80; }).toBe(true);
  await showPiece(page, page.getByRole('button', { name: /^Draw the Question background/ }));
  await page.getByRole('button', { name: /^Draw the Question background/ }).click();
  // The studio paints its canvas a moment after it opens: wait for it.
  await expect.poll(async () => {
    const p = await studio.getByLabel(/^Drawing of the Question background/).evaluate((c: HTMLCanvasElement) => Array.from(c.getContext('2d')!.getImageData(c.width >> 1, c.height >> 1, 1, 1).data.slice(0, 3)));
    return p[2] > 200 && p[0] < 80;
  }).toBe(true);
  await studio.getByRole('button', { name: 'Cancel' }).click();
  expect(problems).toEqual([]);
});
