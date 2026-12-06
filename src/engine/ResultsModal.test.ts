import { describe, expect, it } from 'vitest';
import { winnerCols } from './ResultsModal';

// Tied teams split into even rows (queue 239): 2 and 2, 3 and 3, 5 and 5.
describe('tied winners sit in even rows', () => {
  it('splits 4, 6, 8 and 10 in half and keeps 2 or 3 in one row', () => {
    expect([1, 2, 3, 4, 6, 8, 10].map(winnerCols)).toEqual([1, 2, 3, 2, 3, 4, 5]);
  });
});
