import { describe, expect, it } from 'vitest';
import { DEFAULT_RHYTHM, LAUNCH_WEEK, rhythmWith } from './rhythm';

describe('launch-week rhythm', () => {
  it('posts at least one TikTok video every day of the launch week (owner)', () => {
    expect(LAUNCH_WEEK).toHaveLength(7);
    for (const d of LAUNCH_WEEK) expect(d.plan.tiktok).toMatch(/^[1-9]\d* videos?$/);
    expect(DEFAULT_RHYTHM.find((r) => r.platform === 'tiktok')!.perWeek).toBeGreaterThanOrEqual(7);
  });
  it('never lets an edit drop TikTok below one a day', () => {
    expect(rhythmWith({ tiktok: { perWeek: 3 } }).find((r) => r.platform === 'tiktok')!.perWeek).toBe(7);
    expect(rhythmWith({ instagram: { perWeek: 4 } }).find((r) => r.platform === 'instagram')!.perWeek).toBe(4);
  });
  it('writes every time as HH:MM', () => {
    for (const r of DEFAULT_RHYTHM) for (const tm of r.times) expect(tm).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
  });
});
