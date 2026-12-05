import { describe, expect, it } from 'vitest';
import { chestChoices, gemsBag, gemsShare, justAhead, lightningAmount, lightningSteps, potionPair, wheelChoices } from './powerSpec';
import type { ThemeItem } from '../theme/types';

const it_ = (ability: string): ThemeItem => ({ id: ability, name: ability, ability, motion: 'none' });
const all = ['double', 'mystery', 'spinner', 'gems', 'freeze', 'tornado', 'lightning', 'potion', 'chest'].map(it_);

describe('Lightning (owner, 2026-12-05)', () => {
  it('never goes below 0', () => { expect(lightningSteps(12, null)).toEqual([5, 10]); expect(lightningAmount(3, [])).toBeNull(); });
  it('never below 25% of the player just ahead', () => {
    expect(justAhead(100, [400, 200, 50])).toBe(200);
    expect(lightningSteps(100, 200)).toEqual([5, 10, 15, 20, 25, 50]);
  });
  it('is not shown when even 5 breaks the rule', () => { expect(lightningAmount(52, [200])).toBeNull(); });
});
describe('Bag O\' Gems', () => {
  it('is positive and splits evenly, rounded down', () => { const b = gemsBag(() => 0.5); expect(b).toBeGreaterThan(0); expect(gemsShare(300, 7)).toBe(42); });
});
describe('Wheel, Prize Chest, Potion', () => {
  it('Wheel holds 3 to 5 power-ups, never itself, the Potion or the Chest', () => {
    for (let k = 0; k < 20; k++) { const c = wheelChoices(all); expect(c.length).toBeGreaterThanOrEqual(3); expect(c.length).toBeLessThanOrEqual(5); expect(c.some((x) => ['spinner', 'potion', 'chest'].includes(x.ability))).toBe(false); }
  });
  it('Prize Chest offers 3 wanted power-ups', () => { const c = chestChoices(all); expect(c).toHaveLength(3); expect(c.some((x) => ['lightning', 'freeze', 'chest', 'spinner', 'potion'].includes(x.ability))).toBe(false); });
  it('Potion gives 2 good power-ups', () => { const p = potionPair(all); expect(p).toHaveLength(2); expect(p.every((x) => ['double', 'mystery', 'gems'].includes(x.ability))).toBe(true); });
});
