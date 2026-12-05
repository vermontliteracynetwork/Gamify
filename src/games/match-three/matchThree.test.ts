import { describe, expect, it } from 'vitest';
import { tapSpecial, armedBlast, armSecond, specialSwap, clearAndRefill, createGrid, findMatches, hasAnyValidMove, cornerSquares, isAdjacent, mixGrid, pickCorner, pointsFor, touchedCorners, rainbowSwap, resolveMatches, swapTiles, wouldMatch, type Grid } from './matchThree';

const g = (kinds: number[][]): Grid => kinds.map((row) => row.map((kind, i) => ({ id: i + kind * 100 + Math.random(), kind })));

describe('match three', () => {
  it('new boards have no matches and at least one move', () => {
    for (let i = 0; i < 20; i++) {
      const grid = createGrid(7, 7);
      expect(findMatches(grid).size).toBe(0);
      expect(hasAnyValidMove(grid)).toBe(true);
    }
  });
  it('the Tornado mixes the same pieces into new spots, with no match and a move', () => {
    for (let i = 0; i < 20; i++) {
      const grid = createGrid(7, 7);
      const mixed = mixGrid(grid);
      expect(findMatches(mixed).size).toBe(0);
      expect(hasAnyValidMove(mixed)).toBe(true);
      const ids = (x: Grid) => x.flat().map((tl) => tl.id);
      expect([...ids(mixed)].sort()).toEqual([...ids(grid)].sort());
      expect(ids(mixed)).not.toEqual(ids(grid));
    }
  });
  it('a power-up on a corner touches the 4 squares that meet there', () => {
    expect(cornerSquares({ row: 3, col: 4 })).toEqual([{ row: 2, col: 3 }, { row: 2, col: 4 }, { row: 3, col: 3 }, { row: 3, col: 4 }]);
  });
  it('a match engages every power-up whose corner touches one of its squares', () => {
    const corners = [{ row: 2, col: 2 }, { row: 4, col: 4 }, { row: 5, col: 2 }];
    // A row of 3 along row 3, columns 3 to 5: touches the corner at (4, 4) only.
    expect(touchedCorners(corners, new Set(['3,3', '3,4', '3,5']))).toEqual([1]);
    // A column of 3 down column 1, rows 1 to 3: touches (2, 2) through square (1, 1).
    expect(touchedCorners(corners, new Set(['1,1', '2,1', '3,1']))).toEqual([0]);
    // Diagonal neighbours of a corner's squares do not count.
    expect(touchedCorners(corners, new Set(['0,0', '0,1', '0,2']))).toEqual([]);
    // One clear can touch two corners at once.
    expect(touchedCorners(corners, new Set(['4,1', '4,2', '4,3']))).toEqual([1, 2]);
  });
  it('a new power-up corner is inside the board, off the edges and away from others', () => {
    for (let i = 0; i < 50; i++) {
      const taken = [{ row: 3, col: 3 }];
      const c = pickCorner(7, 7, taken)!;
      expect(c.row).toBeGreaterThanOrEqual(2); expect(c.row).toBeLessThanOrEqual(5);
      expect(c.col).toBeGreaterThanOrEqual(2); expect(c.col).toBeLessThanOrEqual(5);
      expect(Math.max(Math.abs(c.row - 3), Math.abs(c.col - 3))).toBeGreaterThanOrEqual(2);
    }
    // A crowded board still finds a free corner, never a taken one.
    const full = [];
    for (let r = 1; r < 3; r++) for (let c = 1; c < 3; c++) full.push({ row: r, col: c });
    const last = pickCorner(3, 3, full.slice(1))!;
    expect(last).toEqual({ row: 1, col: 1 });
    expect(pickCorner(3, 3, full)).toBeNull();
  });
  it('finds rows and columns of 3+', () => {
    const grid = g([[1, 1, 1, 2], [3, 4, 5, 2], [0, 5, 4, 2]]);
    expect([...findMatches(grid)].sort()).toEqual(['0,0', '0,1', '0,2', '0,3', '1,3', '2,3'].sort());
  });
  it('swaps only neighbors', () => {
    expect(isAdjacent({ row: 0, col: 0 }, { row: 0, col: 1 })).toBe(true);
    expect(isAdjacent({ row: 0, col: 0 }, { row: 1, col: 1 })).toBe(false);
    const grid = g([[1, 2], [3, 4]]);
    expect(swapTiles(grid, { row: 0, col: 0 }, { row: 0, col: 1 })[0].map((t) => t.kind)).toEqual([2, 1]);
  });
  it('drops tiles down and refills the top, keeping survivors', () => {
    const grid = g([[5], [1], [1], [1]]);
    const next = clearAndRefill(grid, new Set(['1,0', '2,0', '3,0']));
    expect(next[3][0].kind).toBe(5);
    expect(next.flat()).toHaveLength(4);
  });
  it('scores bigger matches and cascades higher', () => {
    expect(pointsFor(3, 1)).toBe(30);
    expect(pointsFor(4, 1)).toBe(60);
    expect(pointsFor(3, 2)).toBe(60);
  });
  it('four in a row makes a line piece where the swap landed', () => {
    const grid = g([[1, 1, 1, 1, 2], [3, 4, 5, 0, 2], [0, 5, 4, 3, 5]]);
    const res = resolveMatches(grid, [{ row: 0, col: 2 }]);
    expect(res.made).toHaveLength(1);
    expect(res.made[0].pos).toEqual({ row: 0, col: 2 });
    expect(res.made[0].tile.special).toBe('row');
    const next = clearAndRefill(grid, res.cleared, Math.random, res.made);
    expect(next[0][2].special).toBe('row');
  });
  it('an L shape makes a star burst, and five makes a rainbow', () => {
    const l = g([[1, 1, 1, 2], [3, 4, 1, 2], [0, 5, 1, 3]]);
    expect(resolveMatches(l).made.map((m) => m.tile.special)).toEqual(['burst']);
    const five = g([[2, 2, 2, 2, 2], [3, 4, 5, 0, 1], [0, 5, 4, 3, 5]]);
    expect(resolveMatches(five).made.map((m) => m.tile.special)).toEqual(['rainbow']);
  });
  it('a line piece caught in a match clears its whole row', () => {
    const grid = g([[1, 1, 1, 2, 3], [3, 4, 5, 0, 2], [0, 5, 4, 3, 5]]);
    grid[0][0].special = 'col';
    const res = resolveMatches(grid);
    expect(res.fired.map((f) => f.special)).toEqual(['col']);
    expect(res.cleared.has('2,0')).toBe(true);
  });
  it('a rainbow swapped with a piece clears every piece of that kind', () => {
    const grid = g([[1, 2, 1], [3, 1, 2], [1, 0, 4]]);
    grid[0][1] = { id: 999, kind: -1, special: 'rainbow' };
    expect(wouldMatch(grid, { row: 0, col: 1 }, { row: 0, col: 0 })).toBe(true);
    const res = rainbowSwap(grid, { row: 0, col: 1 }, { row: 0, col: 0 })!;
    expect([...res.cleared].sort()).toEqual(['0,0', '0,1', '0,2', '1,1', '2,0'].sort());
  });
  it('a solid 3 by 3 block makes one burst and the rest pop (never freezes)', () => {
    const grid = g([[2, 2, 2, 0], [2, 2, 2, 1], [2, 2, 2, 3], [4, 5, 0, 1]]);
    const res = resolveMatches(grid);
    expect(res.made).toHaveLength(1);
    expect(res.cleared.size - res.made.length).toBeGreaterThan(0);
  });
  it('a special where a new one is made still goes off', () => {
    const grid = g([[1, 1, 1, 1, 2], [3, 4, 5, 0, 2], [0, 5, 4, 3, 5]]);
    grid[0][2].special = 'col';
    const res = resolveMatches(grid, [{ row: 0, col: 2 }]);
    expect(res.fired.map((f) => f.special)).toEqual(['col']);
    expect(res.cleared.has('2,2')).toBe(true);
  });
  it('special pieces have no color and go off when swapped (owner, 2026-12-05)', () => {
    const grid = g([[1, 2, 3, 4], [5, 0, 1, 2], [3, 4, 5, 0]]);
    grid[1][1] = { id: 999, kind: -1, special: 'row' };
    expect(wouldMatch(grid, { row: 1, col: 1 }, { row: 1, col: 2 })).toBe(true);
    const res = specialSwap(grid, { row: 1, col: 1 }, { row: 0, col: 1 })!;
    expect([...res.cleared].sort()).toEqual(['1,0', '1,1', '1,2', '1,3']);
  });
  it('the star bursts the 3 by 3 twice: it stays for a second blast after the fall', () => {
    const grid = g([[1, 2, 3, 4], [5, 0, 1, 2], [3, 4, 5, 0]]);
    grid[1][1] = { id: 999, kind: -1, special: 'burst' };
    const first = armSecond(grid, specialSwap(grid, { row: 1, col: 1 }, { row: 1, col: 2 })!);
    expect(first.cleared.size).toBe(9);
    expect(first.made.map((m) => m.tile.special)).toEqual(['burst2']);
    const after = clearAndRefill(grid, first.cleared, Math.random, first.made);
    const second = armedBlast(after)!;
    expect(second.cleared.size).toBeGreaterThanOrEqual(4);
    expect(armSecond(after, second).made).toHaveLength(0);
  });
  it('a tapped special goes off; a match beside one sets it off (owner, 2026-12-05)', () => {
    const grid = g([[1, 1, 1, 4], [5, 0, 3, 2], [3, 4, 5, 0]]);
    grid[1][1] = { id: 998, kind: -1, special: 'col' };
    expect([...resolveMatches(grid).cleared]).toContain('2,1');
    const tapped = tapSpecial(grid, { row: 1, col: 1 })!;
    expect([...tapped.cleared].sort()).toEqual(['0,1', '1,1', '2,1']);
    expect(tapSpecial(grid, { row: 0, col: 0 })).toBeNull();
  });
});
