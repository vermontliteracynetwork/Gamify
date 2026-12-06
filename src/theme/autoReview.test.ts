import { describe, expect, it } from 'vitest';
import { autoReview } from './autoReview';
import { classicTheme } from './classic';

import { getGame } from '../games/registry';

// A complete theme: every piece and every default power-up has its own picture (owner, 2026-12-05).
const all = Object.fromEntries(getGame('game-show')!.themePieces.map((p) => [p.id, { image: `data:image/png;base64,${p.id}` }]));
const items = classicTheme('game-show').items!.map((it) => ({ ...it, image: `data:image/png;base64,${it.id}` }));
const theme = (name: string, tags: string[] = [], pieces: Record<string, { color?: string; image?: string }> = all) => ({ ...classicTheme('game-show'), name, tags, pieces, items });
describe('autoReview', () => {
  it('approves a clean theme with its own art', () => expect(autoReview(theme('Quirky Capybaras', ['capybaras'])).lane).toBe('approve'));
  it('holds brands and characters for a person', () => expect(autoReview(theme('Mario Party')).lane).toBe('hold'));
  it('holds a theme with almost no art', () => expect(autoReview(theme('Ocean Day', [], { a: { color: '#fff' } })).lane).toBe('hold'));
  it('holds a theme with a piece or a power-up still Classic', () => {
    const { background: _b, ...most } = all; void _b;
    expect(autoReview(theme('Ocean Day', [], most))).toMatchObject({ lane: 'hold', why: expect.stringMatching(/picture/) });
    expect(autoReview({ ...theme('Ocean Day'), items: items.map((it, i) => (i ? it : { ...it, image: undefined })) }).lane).toBe('hold');
  });
  it('strikes only clear rule-breaking words', () => expect(autoReview(theme('nazi stuff')).lane).toBe('strike'));
  it('does not strike on a word inside another word', () => expect(autoReview(theme('Sussex Seashells')).lane).not.toBe('strike'));
  it('reads power-up names and picture descriptions too', () => {
    expect(autoReview({ ...theme('Ocean Day'), items: items.map((it, i) => (i ? it : { ...it, name: 'Pikachu' })) }).lane).toBe('hold');
  });
  it('holds a student credit that looks like a full name', () => {
    expect(autoReview({ ...theme('Ocean Day'), studentDesigner: 'Ava Johnson' }).lane).toBe('hold');
    expect(autoReview({ ...theme('Ocean Day'), studentDesigner: 'Ava' }).lane).toBe('approve');
  });
  it('holds text colors below AA contrast', () => {
    const th = theme('Ocean Day');
    expect(autoReview({ ...th, colors: { ...th.colors, text: '#cccccc', surface: '#ffffff' } })).toMatchObject({ lane: 'hold', why: expect.stringMatching(/4.5 to 1/) });
  });
});

describe('Classic colors pass the contrast check in every game', () => {
  it('no Classic theme is held for its own colors', async () => {
    const { GAMES } = await import('../games/registry');
    const { lowContrast } = await import('./autoReview');
    expect(GAMES.map((g) => [g.id, lowContrast(classicTheme(g.id))]).filter(([, x]) => x)).toEqual([]);
  });
});

describe('automatic border on custom art (queue 304)', () => {
  it('knows a solid picture edge from a see-through one', async () => {
    const { edgeIsSolid } = await import('./FramedArt');
    const img = (alphaEdge: number) => { const w = 8, a = new Uint8ClampedArray(w * w * 4); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const edge = x === 0 || y === 0 || x === w - 1 || y === w - 1; a[(y * w + x) * 4 + 3] = edge ? alphaEdge : 255; } return a; };
    expect(edgeIsSolid(img(255), 8, 8)).toBe(true);
    expect(edgeIsSolid(img(0), 8, 8)).toBe(false);
  });
});
