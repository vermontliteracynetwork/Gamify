import { describe, expect, it } from 'vitest';
import { missingSettings, needsSetting, normalizeSetting, pieceSetting, settingFromStroke, settingMidpoint } from './pieceSetting';
import { classicTheme } from './classic';
import { territoryManifest } from '../games/territory/manifest';
import { entranceFor } from '../games/territory/looks';
import { templatePieces } from './builder/template';
import type { GameTheme } from './types';

const bg = territoryManifest.themePieces.find((p) => p.id === 'background')!;
const withBg = (extra: Partial<GameTheme['pieces'][string]> = {}): GameTheme => ({ ...classicTheme('territory'), pieces: { background: { image: 'data:image/png;base64,AAAA', ...extra } } });

describe('piece settings (owner, 2026-12-05: the entrance drawn on the background)', () => {
  it('Territory says Background, has no Entrance piece, and asks for the entrance as a required line', () => {
    expect(bg.label).toBe('Background');
    expect(territoryManifest.themePieces.some((p) => p.id === 'entrance' || /room/i.test(p.label))).toBe(false);
    expect(bg.setting).toMatchObject({ id: 'entrance', kind: 'line', label: 'Entrance', required: true });
    expect(bg.hint).toMatch(/entrance/i);
    expect(bg.hint).toMatch(/physically or digitally/);
    expect(bg.hint).not.toMatch(/draw.*by hand/i);
    // No Entrance page on the printable or digital templates.
    expect(templatePieces(territoryManifest).some((p) => p.id === 'entrance')).toBe(false);
  });

  it('normalizes: clamps into the picture, drops bad points, needs a real line', () => {
    expect(normalizeSetting({ id: 'entrance', kind: 'line', points: [[-0.2, 0.5], [0.5, 1.4], ['x', 1], [0.8, 0.5]] }))
      .toEqual({ id: 'entrance', kind: 'line', points: [[0, 0.5], [0.5, 1], [0.8, 0.5]] });
    expect(normalizeSetting({ id: 'entrance', kind: 'line', points: [[0.5, 0.5]] })).toBeUndefined();
    expect(normalizeSetting({ id: 'entrance', kind: 'line', points: [[0.5, 0.5], [0.501, 0.5]] })).toBeUndefined();
    expect(normalizeSetting({ id: 'entrance', kind: 'dot', points: [[0, 0], [1, 1]] })).toBeUndefined();
    expect(normalizeSetting(undefined)).toBeUndefined();
    expect(normalizeSetting('nope')).toBeUndefined();
  });

  it('turns a stroke on the canvas into fractions, kept small, and finds its middle on the line', () => {
    const stroke: [number, number][] = Array.from({ length: 300 }, (_, i) => [600 + i, 400] as [number, number]);
    const s = settingFromStroke(bg.setting!, stroke, 1200, 750)!;
    expect(s.id).toBe('entrance');
    expect(s.points.length).toBeLessThanOrEqual(64);
    expect(s.points[0]).toEqual([0.5, 0.5333]);
    expect(settingMidpoint(s)[0]).toBeCloseTo((600 + 899) / 2 / 1200, 2);
    expect(settingMidpoint({ id: 'e', kind: 'line', points: [[0, 0], [0, 0.4], [0.4, 0.4]] })).toEqual([0, 0.4]);
  });

  it('saves and loads through JSON unchanged', () => {
    const theme = withBg({ setting: { id: 'entrance', kind: 'line', points: [[0.7, 0.3], [0.8, 0.32]] } });
    const back = JSON.parse(JSON.stringify(theme)) as GameTheme;
    expect(pieceSetting(back, 'background', 'entrance')).toEqual(theme.pieces.background.setting);
  });

  it('a missing required setting blocks finishing only once the background is uploaded', () => {
    const classic = { ...classicTheme('territory'), pieces: {} };
    expect(missingSettings(territoryManifest.themePieces, classic)).toEqual([]);
    expect(needsSetting(bg, withBg())).toBe(true);
    expect(missingSettings(territoryManifest.themePieces, withBg()).map((p) => p.id)).toEqual(['background']);
    const done = withBg({ setting: { id: 'entrance', kind: 'line', points: [[0.7, 0.3], [0.8, 0.32]] } });
    expect(missingSettings(territoryManifest.themePieces, done)).toEqual([]);
    // A broken saved line counts as missing.
    expect(needsSetting(bg, withBg({ setting: { id: 'entrance', kind: 'line', points: [[0.7, 0.3]] } }))).toBe(true);
  });

  it('the game reads the drawn line as the entrance; old themes with an Entrance picture still load', () => {
    const done = withBg({ setting: { id: 'entrance', kind: 'line', points: [[0.6, 0.3], [0.8, 0.3]] } });
    expect(entranceFor(done).entrance).toEqual([0.7, 0.3]);
    expect(entranceFor(done).door).toBeUndefined();
    const old: GameTheme = { ...withBg(), pieces: { ...withBg().pieces, entrance: { image: 'data:image/png;base64,BBBB' } } };
    expect(entranceFor(old)).toEqual({ background: 'data:image/png;base64,AAAA', entrance: undefined, door: 'data:image/png;base64,BBBB' });
    expect(entranceFor({ ...classicTheme('territory'), pieces: {} })).toEqual({});
  });
});
