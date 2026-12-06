import { describe, expect, it } from 'vitest';
import { applyCalm, DEFAULT_SETTINGS, initialSettings, PRESETS, volume, withDefaults } from './settings';

describe('settings', () => {
  it('calm mode quiets motion, music and celebrations', () => {
    const calm = applyCalm(DEFAULT_SETTINGS, true);
    expect(calm).toMatchObject({ calm: true, motion: 'still', celebrations: 'small', backgrounds: 'plain', music: 0, timers: 'off' });
    expect(calm.effects).toBeLessThanOrEqual(2);
  });
  it('starts gentle (not still) when the device asks for reduced motion', () => expect(initialSettings(true).motion).toBe('gentle'));
  it('all sound off silences every channel', () => {
    const s = { ...DEFAULT_SETTINGS, allSoundOff: true };
    expect([volume(s, 'effects'), volume(s, 'music'), volume(s, 'voice')]).toEqual([0, 0, 0]);
  });
  it('Music and Sound effects go Off, Low, Medium, High; Music High is the old Game Show 1 of 5', () => {
    expect(DEFAULT_SETTINGS.effects).toBe(2); expect(DEFAULT_SETTINGS.music).toBe(2);
    expect(volume({ ...DEFAULT_SETTINGS, music: 3 }, 'music')).toBeCloseTo(0.2);
    expect(volume({ ...DEFAULT_SETTINGS, effects: 0 }, 'effects')).toBe(0);
    expect(volume({ ...DEFAULT_SETTINGS, voice: 5 }, 'voice')).toBe(1);
  });
  it('low vision preset enlarges text and raises contrast', () => expect(PRESETS['low-vision'](DEFAULT_SETTINGS)).toMatchObject({ textSize: 'larger', highContrast: true }));
  it('quiet room keeps sound on but soft, with no music', () => expect(PRESETS.quiet({ ...DEFAULT_SETTINGS, allSoundOff: true })).toMatchObject({ allSoundOff: false, effects: 1, music: 0, celebrations: 'small' }));
  it('little reader turns on big text (read-aloud stays off until tapped), and turns timers off', () => expect(PRESETS['little-reader'](DEFAULT_SETTINGS)).toMatchObject({ autoRead: false, textSize: 'larger', timers: 'off', readFirstSeconds: 0 }));
  it('old saved settings get new defaults', () => expect(withDefaults({ effects: 1, soundScale: 3 })).toEqual({ ...DEFAULT_SETTINGS, effects: 1, soundScale: 3 }));
  it('settings saved on the old 0-5 scale start on Medium, Off stays Off', () => expect(withDefaults({ effects: 5, music: 0 })).toMatchObject({ effects: 2, music: 0, soundScale: 3 }));
  it('saved tools merge with new tool defaults', () => expect(withDefaults({ tools: { calculator: false } as never }).tools).toMatchObject({ calculator: false, listen: true, timesTable: false }));
});

// Every game starts Music and Sound effects on Medium (owner, 2026-12-05,
// queue 300): no game sets its own level or its own volume.
describe('no game overrides the sound levels', () => {
  it('no game file sets music or effects levels, or a volume of its own', async () => {
    const files = import.meta.glob('../games/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    const bad = Object.entries(files).filter(([f, src]) => !f.includes('.test.') && /\b(music|effects)\s*:\s*[0-3]\b|\.volume\s*=/.test(src)).map(([f]) => f);
    expect(bad).toEqual([]);
  });
});
