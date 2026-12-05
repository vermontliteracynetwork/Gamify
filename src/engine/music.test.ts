import { describe, expect, it } from 'vitest';
import { GAME_SONGS, POWER_SOUNDS } from './music';

// Owner, 2026-12-05: "never allow me to upload the same sound effect to
// multiple power ups, or background songs to the same games".
describe('sound uploads stay one-to-one', () => {
  it('no two power-ups share a sound', () => {
    const files = Object.values(POWER_SOUNDS);
    expect(new Set(files).size).toBe(files.length);
  });
  it('no two games share a background song, and songs are not power-up sounds', () => {
    const songs = Object.values(GAME_SONGS).flatMap((g) => Object.values(g));
    expect(new Set(songs).size).toBe(songs.length);
    for (const s of songs) expect(Object.values(POWER_SOUNDS)).not.toContain(s);
  });
});
