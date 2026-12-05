import { describe, expect, it } from 'vitest';
import { castQuality, catchFish, FISH, pointsFor } from './fish';

describe('cast and catch', () => {
  it('rates casts: the sweet spot is best, a short cast is worst', () => {
    expect(castQuality(0.62)).toBe(3);
    expect(castQuality(0.72)).toBe(2);
    expect(castQuality(0.1)).toBe(0);
  });
  it('a weak cast never lands a legendary fish; sizes stay in range', () => {
    for (let i = 0; i < 200; i++) {
      const { fish, cm } = catchFish(0);
      expect(fish.rarity).toBeLessThan(2);
      expect(cm).toBeGreaterThanOrEqual(fish.cm[0]);
      expect(cm).toBeLessThanOrEqual(fish.cm[1]);
    }
  });
  it('rarer and bigger fish are worth more', () => {
    const guppy = FISH.find((f) => f.id === 'guppy')!, koi = FISH.find((f) => f.id === 'goldfish')!;
    expect(pointsFor(koi, 40)).toBeGreaterThan(pointsFor(guppy, 5));
  });
});

import { catchItem, itemEffect } from './fish';
import type { ThemeItem } from '../../theme/types';
describe('power-up catches', () => {
  const boot: ThemeItem = { id: 'b', name: 'Boot', ability: 'lose', amount: 100, motion: 'bob' };
  const rainbow: ThemeItem = { id: 'r', name: 'Rainbow fish', ability: 'points', amount: 1000, motion: 'sparkle' };
  it('turns up on its chance, otherwise a fish', () => {
    expect(catchItem([], () => 0)).toBeNull();
    expect(catchItem([boot, rainbow], () => 0.1)?.name).toBe('Boot');
    expect(catchItem([boot, rainbow], () => 0.21)).toBeNull();
    expect(catchItem([boot, rainbow], () => 0.19)).not.toBeNull();
  });
  it('caps every item together at 60 percent', () => {
    const many = Array.from({ length: 8 }, (_, i) => ({ ...boot, id: `b${i}` }));
    expect(catchItem(many, () => 0.59)).not.toBeNull();
    expect(catchItem(many, () => 0.61)).toBeNull();
  });
  it('does what its ability says', () => {
    expect(itemEffect(boot).points).toBe(-100);
    expect(itemEffect(rainbow).points).toBe(1000);
    expect(itemEffect({ ...boot, ability: 'double' }).double).toBe(true);
    expect(itemEffect({ ...boot, ability: 'shield' }).shield).toBe(true);
    expect([-50, 50, 100, 250, 500]).toContain(itemEffect({ ...boot, ability: 'mystery' }, () => 0.99).points);
  });
  it('the Shield keeps the boot and a bad bottle from taking XP', () => {
    const bottle: ThemeItem = { ...boot, ability: 'mystery' };
    expect(itemEffect(boot, Math.random, true)).toMatchObject({ points: 0, saved: true });
    expect(itemEffect(bottle, () => 0, true)).toMatchObject({ points: 0, saved: true });
    expect(itemEffect(bottle, () => 0, false).points).toBe(-50);
    // A good bottle still gives its XP under the Shield.
    expect(itemEffect(bottle, () => 0.99, true).points).toBe(500);
  });
  it('a setback never takes more XP than you have', () => {
    expect(itemEffect(boot, Math.random, false, 30).points).toBe(-30);
    expect(itemEffect(boot, Math.random, false, 0).points).toBe(0);
  });
});
