import { describe, expect, it } from 'vitest';
import { POWER_SOUNDS } from './music';
import { SHOW_POWERS, soundFor } from './PowerUpPop';
import { bowlingManifest } from '../games/bowling/manifest';
import { bubblePopManifest } from '../games/bubble-pop/manifest';
import { castCatchManifest } from '../games/cast-catch/manifest';
import { castleQuestManifest } from '../games/castle-quest/manifest';
import { gameShowManifest } from '../games/game-show/manifest';
import { googlerManifest } from '../games/googler/manifest';
import { matchThreeManifest } from '../games/match-three/manifest';

// Owner, 2026-12-05: "add all the music and sound effects to real games".
// Every chart power-up in every game plays her own clip, never a stand-in.
describe('every game power-up plays her clip', () => {
  const games = [bowlingManifest, bubblePopManifest, castCatchManifest, castleQuestManifest, gameShowManifest, googlerManifest, matchThreeManifest];
  for (const m of games) {
    it(`${m.id}: each Classic chart power-up maps to its own sound`, () => {
      const chart = (m.items?.classic ?? []).filter((it) => it.ability in POWER_SOUNDS);
      expect(chart.length).toBeGreaterThan(0);
      for (const it of chart) expect(soundFor(it)).toBe((POWER_SOUNDS as Record<string, string>)[it.ability]);
    });
  }
  it('the Wheel, Potion and Prize Chest clips belong to their shared shows only', () => {
    expect([...SHOW_POWERS].sort()).toEqual(['chest', 'potion', 'spinner']);
  });
});
