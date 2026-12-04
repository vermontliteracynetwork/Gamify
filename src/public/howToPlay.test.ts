import { describe, expect, it } from 'vitest';
import { shownModes } from '../games/ModeBadge';
import { ALL_GAMES, GAMES } from '../games/registry';
import { guidePowerUps, HOW_TO_PLAY, SHARED_RULES } from './howToPlay';
import { allowedItem, NO_STEAL_ABILITIES } from '../engine/powerUps';

// The How to Play guides stay in step with the games (owner, 2026-12-04:
// "review all so their how to play guides ... are all up to date").
describe('How to Play guides', () => {
  it('every listed game has a guide, and every guide is for a real game', () => {
    for (const g of GAMES) expect(HOW_TO_PLAY.some((h) => h.gameId === g.id), g.id).toBe(true);
    for (const h of HOW_TO_PLAY) expect(ALL_GAMES.some((g) => g.id === h.gameId), h.gameId).toBe(true);
  });

  it('each guide names exactly the ways its game plays (homework only for games a student plays alone)', () => {
    for (const h of HOW_TO_PLAY) {
      const game = ALL_GAMES.find((g) => g.id === h.gameId)!;
      const ways = h.ways.map((w) => w.way);
      expect(ways.filter((w) => w !== 'homework').sort(), h.gameId).toEqual([...shownModes(game.modes)].sort());
      if (ways.includes('homework')) expect(game.modes, h.gameId).toContain('solo');
    }
  });

  it('power-ups come from the game itself, with a note on how they work', () => {
    for (const h of HOW_TO_PLAY) {
      const game = ALL_GAMES.find((g) => g.id === h.gameId)!;
      const powers = guidePowerUps(game);
      // Only what comes up in play (owner, 2026-12-04): the shared no-steal filter.
      const classic = game.items?.classic.filter(allowedItem) ?? [];
      expect(powers.length, h.gameId).toBe(classic.length + (game.items?.abilities.filter((a) => !classic.some((c) => c.ability === a.id) && allowedItem({ ability: a.id }) && a.id !== 'lose').length ?? 0));
      for (const p of powers) expect(NO_STEAL_ABILITIES.has(game.items!.abilities.find((a) => a.label === p.name || game.items!.classic.some((c) => c.name === p.name && c.ability === a.id))?.id ?? ''), `${h.gameId} ${p.name}`).toBe(false);
      for (const p of powers) expect(p.what, `${h.gameId} ${p.name}`).not.toBe('');
      if (powers.length) expect(h.powerNote, h.gameId).toBeTruthy();
      expect(h.pieces.some((p) => /power-?ups?/i.test(p.name)), h.gameId).toBe(false);
    }
  });

  it('guides follow the house words: no "big screen", no other places, no dashes', () => {
    const text = [...SHARED_RULES, ...HOW_TO_PLAY.flatMap((h) => [h.goal, h.powerNote ?? '', ...h.ways.map((w) => w.what), ...h.steps, ...h.pieces.flatMap((p) => [p.name, p.what]), ...h.rules, ...h.settings, ...h.tips])].join('\n');
    expect(text).not.toMatch(/big screen|Vermont|—|–/i);
  });
});
