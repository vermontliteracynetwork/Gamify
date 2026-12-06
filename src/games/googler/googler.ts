// Googler's board logic (teacher, 2026-11-26): a falling-block puzzle that
// starts half full, pushes a new row up from the bottom after every drop,
// and offers only a few landing spots for each block (three). Rows rebuilt from the rules of the classic falling-block
// genre; the teacher pointed at LoveDaisy/tetris_game for the rules only, no
// code is taken from it. Pure functions, so they are tested.

// 12 columns wide (owner, 2026-11-30: "increase the width ... 12 columns").
export const COLS = 12;
export const ROWS = 12;

// The shapes (owner, 2026-12-06: "new shapes for googler should be 1 single,
// row/column of 2, row/column of 4, square with 4, rectangle 3x2 and L shape
// and tee shape"). The game alone makes a shape's format; themes never draw shapes.
export interface ShapeSpec { id: string; name: string; cells: [number, number][] }
export const SHAPES: ShapeSpec[] = [
  { id: 'single', name: 'Single', cells: [[0, 0]] },
  { id: 'pair', name: 'Line of 2', cells: [[0, 0], [0, 1]] },
  { id: 'line', name: 'Line of 4', cells: [[0, 0], [0, 1], [0, 2], [0, 3]] },
  { id: 'square', name: 'Square of 4', cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  { id: 'rect', name: 'Rectangle 3 x 2', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]] },
  { id: 'ell', name: 'L', cells: [[0, 0], [1, 0], [2, 0], [2, 1]] },
  { id: 'tee', name: 'Tee', cells: [[0, 0], [0, 1], [0, 2], [1, 1]] },
];
// How often each shape comes (the friendlier shapes a little more).
const WEIGHTS = [0.8, 1.1, 1.1, 1.2, 0.8, 1.1, 1.1];

// The five square designs (owner, 2026-12-06: "the user should create 5
// different design/color/pattern 1:1 squares ... googler blocks must be perfect
// squares"). Every unit on the board is one of these 1:1 squares; a dropped
// shape is built from one design. Classic's are her five patterned squares
// (src/theme/classic.ts); the colors here match them for sparks and drop guides.
export interface DesignSpec { id: string; name: string; color: string; pastel: string }
export const DESIGNS: DesignSpec[] = [
  { id: 'square-1', name: 'Square 1', color: '#4ba3e8', pastel: '#bfdff3' },
  { id: 'square-2', name: 'Square 2', color: '#fabe37', pastel: '#fff1b8' },
  { id: 'square-3', name: 'Square 3', color: '#ff9b28', pastel: '#ffe0c7' },
  { id: 'square-4', name: 'Square 4', color: '#22b04a', pastel: '#c8f0dc' },
  { id: 'square-5', name: 'Square 5', color: '#f055a5', pastel: '#ffd3e6' },
];
export const pickDesign = (rng: () => number) => Math.floor(rng() * DESIGNS.length) % DESIGNS.length;

// A unit on the board: its square design (one of five), and maybe a
// googly eye (one of five looks) or a power-up (teacher, 2026-11-26: "some
// power ups should be 1:1 placed ... in the block stacks like the googly eyes
// and can be played when the row is cleared"). `power` is a roll the game
// turns into one of its switched-on power-ups.
export interface Cell { id: number; design: number; eye?: number; power?: number }
export type Board = (Cell | null)[][];
export interface Spot { rotation: number; row: number; col: number; cells: [number, number][] }
export interface Block { shape: number; design: number; eyeAt?: number; eye?: number }

let nextId = 1;
const cell = (design: number, eye?: number, power?: number): Cell => ({ id: nextId++, design, ...(eye !== undefined ? { eye } : {}), ...(power !== undefined ? { power } : {}) });

export function pickShape(rng: () => number): number {
  const total = WEIGHTS.reduce((a, b) => a + b, 0);
  let x = rng() * total;
  for (let i = 0; i < WEIGHTS.length; i++) { x -= WEIGHTS[i]; if (x < 0) return i; }
  return 0;
}

// A shape's distinct turns, each normalized to start at row 0, col 0.
export function rotations(shape: number): [number, number][][] {
  const out: [number, number][][] = [];
  const seen = new Set<string>();
  let cur = SHAPES[shape].cells;
  for (let k = 0; k < 4; k++) {
    const minR = Math.min(...cur.map(([r]) => r)), minC = Math.min(...cur.map(([, c]) => c));
    const norm = cur.map(([r, c]) => [r - minR, c - minC] as [number, number]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const key = norm.map((p) => p.join(',')).join(';');
    if (!seen.has(key)) { seen.add(key); out.push(norm); }
    cur = cur.map(([r, c]) => [c, -r] as [number, number]);
  }
  return out;
}

// A new row from the bottom: full but for one or two gaps, and now and then
// a googly eye in one of its units (teacher: "sporadically") and, less
// often, a power-up in another.
export function risingRow(cols: number, rng: () => number, eyeChance = 0.45, powerChance = 0.18): (Cell | null)[] {
  const gaps = new Set<number>();
  const want = rng() < 0.55 ? 1 : 2;
  while (gaps.size < want) gaps.add(Math.floor(rng() * cols));
  const open = [...Array(cols).keys()].filter((c) => !gaps.has(c));
  const eyeCol = rng() < eyeChance ? open[Math.floor(rng() * open.length)] : -1;
  const rest = open.filter((c) => c !== eyeCol);
  const powerCol = rng() < powerChance ? rest[Math.floor(rng() * rest.length)] : -1;
  return Array.from({ length: cols }, (_, c) => (gaps.has(c) ? null : cell(pickDesign(rng), c === eyeCol ? Math.floor(rng() * 5) : undefined, c === powerCol ? Math.floor(rng() * 1000) : undefined)));
}

// The starting board: the bottom half filled (teacher: "start out with a
// halfway filled board"), with more gaps higher up so it looks hand-stacked.
// Owner, 2026-11-30: "start with only one row at the bottom": one rising row
// (with its gaps and googly eyes), the rest empty.
export function createBoard(rng: () => number, rows = ROWS, cols = COLS): Board {
  const board: Board = Array.from({ length: rows }, () => Array<Cell | null>(cols).fill(null));
  board[rows - 1] = risingRow(cols, rng, 0.5, 0.2);
  return board;
}

const fits = (board: Board, cells: [number, number][], row: number, col: number) =>
  cells.every(([r, c]) => { const rr = row + r, cc = col + c; return cc >= 0 && cc < board[0].length && rr < board.length && (rr < 0 || board[rr][cc] === null); });

// Where a block lands when dropped straight down in a column with one turn.
export function landing(board: Board, cells: [number, number][], col: number): number | null {
  const h = Math.max(...cells.map(([r]) => r)) + 1;
  if (!fits(board, cells, -h, col)) return null;
  let row = -h;
  while (fits(board, cells, row + 1, col)) row++;
  // A block that would stick out above the top does not fit there.
  return row >= 0 ? row : null;
}

export function allSpots(board: Board, shape: number): Spot[] {
  const out: Spot[] = [];
  rotations(shape).forEach((cells, rotation) => {
    const w = Math.max(...cells.map(([, c]) => c)) + 1;
    for (let col = 0; col + w <= board[0].length; col++) {
      const row = landing(board, cells, col);
      if (row !== null) out.push({ rotation, row, col, cells });
    }
  });
  return out;
}

export function place(board: Board, block: Block, spot: Spot): Board {
  const next = board.map((r) => r.slice());
  spot.cells.forEach(([r, c], i) => { next[spot.row + r][spot.col + c] = cell(block.design, block.eyeAt === i ? block.eye : undefined); });
  return next;
}

export function fullRows(board: Board): number[] {
  return board.map((row, r) => (row.every((x) => x !== null) ? r : -1)).filter((r) => r >= 0);
}

// Clear the full rows: the rows above fall down. Returns the eyes caught in
// the cleared rows, with where they were, so they can fly to the counter.
export function clearRows(board: Board, rows: number[]): { board: Board; eyes: { row: number; col: number; eye: number; id: number }[]; powers: { row: number; col: number; power: number; id: number }[] } {
  const gone = new Set(rows);
  const eyes: { row: number; col: number; eye: number; id: number }[] = [];
  const powers: { row: number; col: number; power: number; id: number }[] = [];
  rows.forEach((r) => board[r].forEach((x, c) => {
    if (x?.eye !== undefined) eyes.push({ row: r, col: c, eye: x.eye, id: x.id });
    if (x?.power !== undefined) powers.push({ row: r, col: c, power: x.power, id: x.id });
  }));
  const kept = board.filter((_, r) => !gone.has(r));
  const empty = Array.from({ length: rows.length }, () => Array<Cell | null>(board[0].length).fill(null));
  return { board: [...empty, ...kept], eyes, powers };
}

// Push a new row in at the bottom; everything moves up one. `spilled` is
// true when a unit was pushed off the top.
export function pushRow(board: Board, row: (Cell | null)[]): { board: Board; spilled: boolean } {
  const spilled = board[0].some((x) => x !== null);
  return { board: [...board.slice(1), row], spilled };
}

// Too full to play on: the top half is squished away (funny, not mean:
// no points are lost, the eyes in it just pop off).
export function squish(board: Board): Board {
  const rows = board.length, cols = board[0].length;
  const keep = Math.floor(rows / 3);
  const kept = board.slice(rows - keep);
  return [...Array.from({ length: rows - keep }, () => Array<Cell | null>(cols).fill(null)), ...kept];
}

const heights = (board: Board) => board[0].map((_, c) => { const r = board.findIndex((row) => row[c] !== null); return r < 0 ? 0 : board.length - r; });
function holes(board: Board): number {
  let n = 0;
  for (let c = 0; c < board[0].length; c++) { let roof = false; for (let r = 0; r < board.length; r++) { if (board[r][c]) roof = true; else if (roof) n++; } }
  return n;
}
// How good a spot is: rows cleared and eyes freed are great; holes and a tall stack are not.
export function rate(board: Board, block: Block, spot: Spot): number {
  const after = place(board, block, spot);
  const full = fullRows(after);
  const eyes = full.reduce((n, r) => n + after[r].filter((x) => x?.eye !== undefined || x?.power !== undefined).length, 0);
  const cleared = clearRows(after, full).board;
  const h = heights(cleared);
  return full.length * 12 + eyes * 6 - holes(cleared) * 3 - Math.max(...h) * 0.6 - h.reduce((a, b) => a + b, 0) * 0.08;
}

// The few spots a player may choose from (teacher: "three choices", five
// with the power-up): always the best one, then others spread across the
// board, in left-to-right order so swiping reads naturally.
export function chooseSpots(board: Board, block: Block, n: number, rng: () => number): Spot[] {
  const all = allSpots(board, block.shape);
  if (all.length <= n) return all.sort((a, b) => a.col - b.col || a.rotation - b.rotation);
  const scored = all.map((s) => ({ s, v: rate(board, block, s) + rng() * 2 })).sort((a, b) => b.v - a.v);
  const out: Spot[] = [scored[0].s];
  const rest = scored.slice(1);
  // Then a mix: the other picks are random, but never the same columns twice
  // when that can be helped.
  while (out.length < n && rest.length) {
    const fresh = rest.filter((x) => !out.some((o) => o.col === x.s.col));
    const pool = fresh.length ? fresh : rest;
    const pick = pool[Math.floor(rng() * pool.length)];
    out.push(pick.s);
    rest.splice(rest.indexOf(pick), 1);
  }
  return out.sort((a, b) => a.col - b.col || a.row - b.row);
}

// The options for one turn (owner, 2026-11-30: "three different options of
// shapes show each time, its never the same shape, and the preview drop
// locations should never overlap"): n different shapes, each with its own
// landing spot, no two spots sharing a unit. The first is the best spot for
// its shape; the others are good but varied. Left to right.
export interface Option { block: Block; spot: Spot }
export function chooseOptions(board: Board, n: number, rng: () => number, eyeChance = 0.15): Option[] {
  const order = SHAPES.map((_, i) => i).map((i) => ({ i, k: rng() * WEIGHTS[i] })).sort((a, b) => b.k - a.k).map((x) => x.i);
  const taken = new Set<string>();
  const out: Option[] = [];
  // Each option wears a different one of the five square designs.
  const designs = DESIGNS.map((_, i) => i).map((i) => ({ i, k: rng() })).sort((a, b) => a.k - b.k).map((x) => x.i);
  for (const shape of order) {
    if (out.length >= n) break;
    const free = allSpots(board, shape).filter((sp) => sp.cells.every(([r, c]) => !taken.has(`${sp.row + r},${sp.col + c}`)));
    if (!free.length) continue;
    // Googly eyes only come up in rows, never inside a dropped shape (owner, 2026-11-30).
    void eyeChance;
    const block: Block = { shape, design: designs[out.length % designs.length] };
    // Every suggested spot works toward clearing rows (owner, 2026-11-30:
    // "placement suggestions should always be within the goal of winning"):
    // each shape gets one of its best two spots.
    const scored = free.map((sp) => ({ sp, v: rate(board, block, sp) + rng() * 0.5 })).sort((a, b) => b.v - a.v);
    const spread = scored.filter((x) => !out.some((o) => Math.abs(o.spot.col - x.sp.col) < 2));
    const best = scored[0].v;
    const good = (spread.length ? spread : scored).filter((x) => x.v >= best - 4);
    const pool = (good.length ? good : scored).slice(0, 2);
    const spot = pool[Math.floor(rng() * pool.length)].sp;
    spot.cells.forEach(([r, c]) => taken.add(`${spot.row + r},${spot.col + c}`));
    out.push({ block, spot });
  }
  return out.sort((a, b) => a.spot.col - b.spot.col || a.spot.row - b.spot.row);
}

// XP (teacher: "xp is gained both by collecting googly eyes and rows cleared"):
// more rows at once pay more; every eye is worth a lot.
export const ROW_XP = [0, 10, 25, 45, 70, 100];
export const EYE_XP = 15;
export const xpFor = (rows: number, eyes: number) => ROW_XP[Math.min(rows, ROW_XP.length - 1)] + eyes * EYE_XP;

export function newBlock(rng: () => number, eyeChance = 0): Block {
  void eyeChance;
  return { shape: pickShape(rng), design: pickDesign(rng) };
}

// Tornado (owner's power-up chart, 2026-12-05: "mixes up ALL the pieces on
// the board"): every placed piece, googly eye and power-up trades places with
// another. The stack keeps its shape (the same squares stay filled), so it
// never makes the board fuller; what sits where is mixed up. Each piece keeps
// its id, so it flies from its old square to its new one.
export function tornadoMix(board: Board, rng: () => number): Board {
  const spots: [number, number][] = [];
  board.forEach((row, r) => row.forEach((x, c) => { if (x) spots.push([r, c]); }));
  const pieces = spots.map(([r, c]) => board[r][c]!);
  for (let i = pieces.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pieces[i], pieces[j]] = [pieces[j], pieces[i]]; }
  // A mix that left every piece where it was is no tornado: turn the order once more.
  if (pieces.length > 1 && pieces.every((p, i) => p === board[spots[i][0]][spots[i][1]])) pieces.push(pieces.shift()!);
  const next = board.map((row) => row.slice());
  spots.forEach(([r, c], i) => { next[r][c] = pieces[i]; });
  return next;
}

export const countEyes = (board: Board) => board.reduce((n, row) => n + row.filter((x) => x?.eye !== undefined).length, 0);
