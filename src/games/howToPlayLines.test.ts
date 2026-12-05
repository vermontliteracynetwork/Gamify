import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';

// How to Play steps on every game's welcome page are 1 to 2 lines (owner,
// 2026-12-05: "yes cap how to play at 1-2 lines. they must be middle aligned
// to the icon on the left"). About 42 characters fit on a line at the short
// laptop size (1190 x 540), so a step holds at most 84 characters. The middle
// alignment is GameWelcome's `items-center` row.
describe('How to Play steps', () => {
  const steps = Object.entries(en as unknown as Record<string, string>).filter(([k]) => /^[a-zA-Z0-9]+\.how\d+$/.test(k));
  it('finds the steps', () => expect(steps.length).toBeGreaterThan(20));
  it.each(steps)('%s fits on 1 to 2 lines', (_k, text) => expect(text.length).toBeLessThanOrEqual(84));
});
