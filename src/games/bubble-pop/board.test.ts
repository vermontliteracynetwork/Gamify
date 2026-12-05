import { describe, expect, it } from 'vitest';
import { colorsLeft, DANGER_ROW, emptyBoard, filled, mixBoard, lowestRow, makeBoard, nextColor, place, pushRow, rescue, shotPoints, traceShot, placeShot } from './board';

describe('bubble pop board', () => {
  it('three of a color pop, and bubbles left hanging fall', () => {
    const b = emptyBoard();
    b.rows[0][0] = 1; b.rows[0][1] = 1;
    b.rows[1][0] = 2; // hangs from the two 1s (row 1 is shifted)
    const res = place(b, 0, 2, 1);
    expect(res.popped).toHaveLength(3);
    expect(res.dropped).toEqual([[1, 0, 2]]);
    expect(filled(res.board)).toBe(0);
    expect(shotPoints(res)).toBe(50);
  });

  it('the Tornado mixes the bubbles: same spots, same colors, new places', () => {
    const b = makeBoard(3);
    const { board, from } = mixBoard(b);
    expect(filled(board)).toBe(filled(b));
    expect(colorsLeft(board)).toEqual(colorsLeft(b));
    const count = (x: typeof b) => x.rows.flat().filter((k) => k !== null).sort().join();
    expect(count(board)).toBe(count(b));
    b.rows.forEach((row, r) => row.forEach((k, c) => expect(board.rows[r][c] === null).toBe(k === null)));
    for (const [key, [r0, c0]] of Object.entries(from)) { const [r, c] = key.split(',').map(Number); expect(board.rows[r][c]).toBe(b.rows[r0][c0]); }
    expect(Object.entries(from).some(([key, [r0, c0]]) => key !== `${r0},${c0}`)).toBe(true);
  });
  it('two of a color just stick', () => {
    const b = emptyBoard();
    b.rows[0][0] = 1;
    const res = place(b, 0, 1, 1);
    expect(res.popped).toHaveLength(0);
    expect(filled(res.board)).toBe(2);
  });

  it('a straight-up shot lands in an empty cell touching the bubbles', () => {
    const b = makeBoard(0, () => 0.3);
    const { cell, path } = traceShot(b, -Math.PI / 2);
    expect(cell).not.toBeNull();
    expect(path.length).toBeGreaterThan(1);
    const [r, c] = cell!;
    expect(b.rows[r][c]).toBeNull();
  });

  it('a rescue clears the bottom rows; a pushed row adds one at the top', () => {
    let b = makeBoard(2, () => 0.4);
    for (let i = 0; lowestRow(b) < DANGER_ROW && i < 10; i++) b = pushRow(b, [0, 1]);
    const before = lowestRow(b);
    expect(lowestRow(rescue(b).board)).toBeLessThan(before);
  });

  it('the next bubble is a color still on the board', () => {
    const b = emptyBoard();
    b.rows[0][3] = 4;
    expect(nextColor(b)).toBe(4);
  });
  it('a rainbow bubble takes the color that pops, and a star burst pops all around it', () => {
    const b = emptyBoard();
    b.rows[0][0] = 2; b.rows[0][1] = 2; b.rows[0][2] = 4; b.rows[0][3] = 4;
    const res = placeShot(b, 1, 0, 'rainbow');
    expect(res.popped.length).toBeGreaterThanOrEqual(3);
    expect(res.popped.every(([, , k]) => k === 2)).toBe(true);
    const full = emptyBoard();
    for (let c = 0; c < 11; c++) { full.rows[0][c] = c % 3; full.rows[1][c % 10] = (c + 1) % 3; }
    const burst = placeShot(full, 2, 5, 'burst');
    expect(burst.popped.length).toBeGreaterThan(3);
  });
});
