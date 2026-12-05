import { describe, expect, it } from 'vitest';
import { ALL_GAMES, getGame } from '../games/registry';
import { allowedItem } from '../engine/powerUps';
import { themeItems } from './items';
import { missingArt } from './complete';
import { classicTheme } from './classic';
import { itemPages, templatePieces } from './builder/template';
import { kitFor } from './ItemArt';
import { savedItems } from './items';

// No custom power-ups (owner, 2026-12-05): a theme only renames and
// retextures the game's default power-ups.
describe('theme power-ups', () => {
  const spec = getGame('bowling')!.items!;
  const classic = spec.classic.filter(allowedItem);

  it('are always the default power-ups, with the default action', () => {
    const saved = [
      { ...classic[0], name: 'Lucky strike', ability: 'mystery', amount: 150, motion: 'none' as const, image: 'data:image/png;base64,AAA' },
      { ...classic[1], id: 'mine-2', name: '  ' },
      ...classic.slice(2),
      // An old custom power-up beyond the defaults is ignored.
      { id: 'custom', name: 'My own', ability: 'double', motion: 'bob' as const },
    ];
    const items = themeItems(spec, saved);
    expect(items.map((it) => it.ability)).toEqual(classic.map((c) => c.ability));
    expect(items[0]).toMatchObject({ id: classic[0].id, name: 'Lucky strike', ability: classic[0].ability, motion: classic[0].motion, image: 'data:image/png;base64,AAA' });
    expect(items[0].amount).toBe(classic[0].amount);
    expect(items[1].name).toBe(classic[1].name);
    expect(items.some((it) => it.name === 'My own')).toBe(false);
  });

  it('play the defaults when a theme has none', () => expect(themeItems(spec, undefined).map((it) => it.id)).toEqual(classic.map((c) => c.id)));

  it('each get their own template page and nothing more, in every game', () => {
    for (const g of ALL_GAMES) {
      const pages = itemPages(g.items);
      expect(pages.length, g.id).toBe(g.items?.classic.filter(allowedItem).length ?? 0);
      for (const p of pages) expect(p.hint, g.id).not.toMatch(/your own power-up|pick what it does/i);
      expect(templatePieces(g).filter((p) => p.id.startsWith('power-')).length, g.id).toBe(pages.length);
    }
  });
});

// Public themes are complete (owner, 2026-12-05).
describe('missingArt', () => {
  it('lists every piece and power-up still Classic, and nothing once all have pictures', () => {
    const blank = classicTheme('game-show');
    const g = getGame('game-show')!;
    expect(missingArt(blank)).toEqual([...g.themePieces.filter((p) => !p.colorOnly && !blank.pieces[p.id]?.image).map((p) => p.label), ...g.items!.classic.filter(allowedItem).map((c) => c.name)]);
    const done = { ...blank, pieces: Object.fromEntries(g.themePieces.map((p) => [p.id, { image: 'data:image/png;base64,A' }])), items: blank.items!.map((it) => ({ ...it, image: 'data:image/png;base64,B' })) };
    expect(missingArt(done)).toEqual([]);
    // Names can stay the defaults; a renamed power-up with no picture still counts as missing.
    expect(missingArt({ ...done, items: done.items.map((it, i) => (i ? it : { ...it, name: 'New name', image: undefined })) })).toEqual([g.items!.classic[0].name]);
  });
});

// Never two of the same kind (owner, 2026-12-05: "YOU MAY NEVER HAVE MORE THAN
// ONE OF THE SAME KIND OF POWER UP (SEE TREASURE CHESTS)").
describe('default power-ups', () => {
  const look = (it: Parameters<typeof kitFor>[0]) => kitFor(it) ?? it.art ?? it.image ?? it.name;
  it('each do something different and look different, in every game', () => {
    for (const g of ALL_GAMES) {
      const classic = g.items?.classic ?? [];
      expect(new Set(classic.map((c) => c.ability)).size, `${g.id} abilities`).toBe(classic.length);
      expect(new Set(classic.map(look)).size, `${g.id} art ${classic.map(look).join(',')}`).toBe(classic.length);
      expect(new Set(classic.map((c) => c.id)).size, `${g.id} ids`).toBe(classic.length);
    }
  });
  it('keep their Classic look when renamed', () => {
    for (const g of ALL_GAMES) for (const c of g.items?.classic ?? []) expect(look({ ...c, name: 'Renamed' }), `${g.id} ${c.name}`).toBe(look(c));
  });
  it('an old theme that still has a removed default (Game Show Treasure Jar) loads its other power-ups by id or action', () => {
    const spec = getGame('game-show')!.items!;
    const old = [
      { id: 'classic-double', name: 'Star', ability: 'double', motion: 'none' as const },
      { id: 'classic-bonus', name: 'Chest', ability: 'bonus', motion: 'none' as const },
      { id: 'classic-jar', name: 'Jar', ability: 'bonus', motion: 'none' as const },
      { id: 'x-spin', name: 'Wheel', ability: 'mystery', motion: 'none' as const },
    ];
    // The chart's power-ups (2026-12-05): the old bonus chests match nothing now; the old mystery spin names the Mystery Box.
    expect(savedItems(spec, old).map((it) => it?.name)).toEqual(['Star', 'Wheel', undefined, undefined, undefined, undefined, undefined, undefined, undefined]);
    expect(themeItems(spec, old).map((it) => it.name)).toEqual(['Star', 'Wheel', 'Wheel', "Bag O' Gems", 'Freeze', 'Tornado', 'Lightning', 'Potion', 'Prize Chest']);
  });
});
