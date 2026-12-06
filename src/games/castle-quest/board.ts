// Board Game rules and board (teacher redesign, 2026-11-08): a flat, classic
// board of square spaces that winds back and forth from Start to Finish, like
// a traditional race board game. Answer right, roll, move that many spaces,
// first to the end wins. Every hop lands on one square.

// Every square is a regular square (owner, 2026-12-05: "remove the roll again
// and lose a turn squares entirely from the board game. Let's rely heavier on
// the power-ups to make it interesting.").
export type SpaceKind = 'regular';
// The Board Game's power-ups (owner's chart, 2026-12-05), one Classic picture each.
export type Power = 'double' | 'spinner' | 'gems' | 'dice' | 'freeze' | 'tornado' | 'shield' | 'lightning' | 'potion' | 'chest';
export const POWERS: Power[] = ['double', 'spinner', 'gems', 'dice', 'freeze', 'tornado', 'shield', 'lightning', 'potion', 'chest'];
// XP for a right answer: the same as Game Show's first row (a 100 XP card).
export const RIGHT_XP = 100;

// Which power-ups can come up for a player right now (owner's chart,
// 2026-12-05): Bag O' Gems never in Solo (one player, or against the
// computer); Lightning never at a shielded player or when it would take too
// much (lightningAmount is null); no second Shield; the Potion, Wheel and
// Prize Chest only when there is something good to give.
export interface DealCtx { solo: boolean; shielded: boolean; lightning: number | null; good: number; wheel: number; chest: number }
export function canDeal(p: string, c: DealCtx): boolean {
  if (p === 'gems') return !c.solo;
  if (p === 'lightning') return !c.shielded && c.lightning !== null;
  if (p === 'shield') return !c.shielded;
  if (p === 'potion') return c.good > 0;
  if (p === 'spinner') return c.wheel > 0;
  if (p === 'chest') return c.chest > 0;
  return true;
}

export const TRAILS = ['short', 'medium', 'long', 'xlong'] as const;
export type Trail = (typeof TRAILS)[number];
// About 10 / 15 / 20 / 25 rounds per player: a right answer most turns and
// an average roll of 3.5 moves about 2.6 squares a turn.
export const TRAIL_SPACES: Record<Trail, number> = { short: 28, medium: 40, long: 52, xlong: 64 };
export const trailOf = (v: string | undefined): Trail => ((TRAILS as readonly string[]).includes(v ?? '') ? (v as Trail) : 'medium');

export type Rnd = () => number;
export const roll = (rnd: Rnd = Math.random) => 1 + Math.floor(rnd() * 6);

export interface Cell { x: number; y: number; dir: 'r' | 'l' | 'd' | 'u' }
export interface Layout { cols: number; rows: number; cells: Cell[]; size: number }

// Curvy pathways (owner, 2026-12-05: "keep the board game tiles square but i
// want the pattern of the board (pathway i guess) to be curvier, more squiggle
// variety to the lines. make sure each pattern for each game board length is
// different"). The squares stay square on a grid; the path runs across the
// board in bands, and inside a band it waves up and down (its profile: the
// row it sits on in each column), then drops to the next band and comes back
// the other way. Each band can wave differently.
export type Profile = (k: number) => number;
export interface PathPattern { band: number; gap: number; profiles: Profile[] }
const wave = (vals: number[], phase = 0): Profile => (k) => vals[(k + phase) % vals.length];
export const PATTERNS = {
  snake: { band: 1, gap: 1, profiles: [() => 0] },
  // Short (redrawn 2026-12-05, finish bottom right): a big swoop, or steps.
  'short-a': { band: 4, gap: 1, profiles: [wave([0, 1, 2, 3, 3, 2, 1, 1, 2, 3])] },
  'short-b': { band: 3, gap: 1, profiles: [wave([0, 0, 1, 1, 2, 2]), wave([2, 2, 1, 1, 0, 0])] },
  // Medium (redrawn 2026-12-05, finish bottom right): a double hump, or a
  // swell that alternates with flat stretches.
  'medium-a': { band: 3, gap: 1, profiles: [wave([0, 1, 2, 1, 0, 1, 2, 2, 1])] },
  'medium-b': { band: 3, gap: 1, profiles: [wave([0, 0, 2, 2, 2, 0]), () => 1, wave([2, 1, 0, 0, 1, 2])] },
  // Long: long swells, or a zigzag with resting flats.
  'long-a': { band: 3, gap: 1, profiles: [wave([0, 0, 0, 1, 2, 2, 2, 1])] },
  'long-b': { band: 3, gap: 1, profiles: [wave([0, 1, 2, 1, 0, 0]), wave([2, 1, 0, 1, 2, 2])] },
  // Extra long: three different waves in turn, or ripples and dashes.
  'xlong-a': { band: 3, gap: 1, profiles: [wave([0, 0, 1, 1]), wave([0, 1, 2, 2, 1, 0]), wave([2, 2, 1, 0, 0, 1])] },
  'xlong-b': { band: 2, gap: 1, profiles: [wave([0, 1, 1, 0]), () => 0, wave([1, 0, 0, 1])] },
} satisfies Record<string, PathPattern>;
export type PatternId = keyof typeof PATTERNS;

function walk(n: number, cols: number, pat: PathPattern): Cell[] {
  const cells: Cell[] = [];
  const add = (x: number, y: number, dir: Cell['dir']) => { if (cells.length < n) cells.push({ x, y, dir }); };
  let band = 0;
  const p0 = pat.profiles[0](0);
  add(0, p0, 'r');
  let y = p0;
  while (cells.length < n) {
    const right = band % 2 === 0;
    const prof = pat.profiles[band % pat.profiles.length];
    const base = band * (pat.band + pat.gap);
    const X = (k: number) => (right ? k : cols - 1 - k);
    for (let k = 1; k < cols && cells.length < n; k++) {
      add(X(k), y, right ? 'r' : 'l');
      // The last column only drops to the next band, so it never crosses itself.
      if (k === cols - 1) break;
      const want = base + prof(k);
      while (y !== want && cells.length < n) { const down = want > y; y += down ? 1 : -1; add(X(k), y, down ? 'd' : 'u'); }
    }
    band++;
    const next = pat.profiles[band % pat.profiles.length];
    const want = band * (pat.band + pat.gap) + next(0);
    while (y < want && cells.length < n) { y++; add(X(cols - 1), y, 'd'); }
  }
  return cells;
}

// Lay `n` squares out along the pattern. The column count is the one that
// gives the biggest squares in a w x h box, so the board always fills the screen.
// Drawn shapes for Short and Medium (owner, 2026-12-05): start on the left,
// finish in the bottom right corner. Short: "one loop towards the right, loop
// back to the left, and then it should end on the right". Medium: "a curvy
// squiggle line from left to right on the top, and then ... back to the left
// bottom corner on a diagonal, and then back up to the right on a diagonal,
// and then straight down, ending on the bottom right corner". Each shape is
// waypoints in fractions of the board; `a` and `b` (0 to 1) stretch it a
// little so some grid fits the exact number of squares (Short may start a
// square or two in from the left edge).
type Pt = [number, number];
export const SHAPES: Record<string, (a: number, b: number) => Pt[]> = {
  'short-loop': (a, b) => { const r = 0.6 + a * 0.35, t = 0.25, s0 = b * 0.25; return [[s0, 0], [r, 0], [1, t], [1, 0.5], [1 - r, 0.5], [0, 0.5 + t], [0, 1], [1, 1]]; },
  'medium-zig': (a, b) => { const hi = 0.3 + a * 0.1, low = 0.6 + b * 0.15, run = 0.25 + b * 0.25, up = 0.55 + a * 0.15;
    return [[0, 0.15], [0.25, 0], [0.5, 0.15], [0.75, 0], [1, 0.15], [1, hi], [0, low], [0, 1], [run, 1], [1, up], [1, 1]]; },
};
// The squares along the waypoints on a cols x rows grid, one step at a time
// (a diagonal becomes a staircase). Null when the path would touch itself.
export function trace(pts: Pt[], cols: number, rows: number): Cell[] | null {
  const P = pts.map(([x, y]) => [Math.round(x * (cols - 1)), Math.round(y * (rows - 1))]);
  const cells: Cell[] = [{ x: P[0][0], y: P[0][1], dir: 'r' }];
  for (let i = 1; i < P.length; i++) {
    const a = cells[cells.length - 1], [bx, by] = P[i], dx = bx - a.x, dy = by - a.y;
    let x = a.x, y = a.y;
    while (x !== bx || y !== by) {
      const fx = dx ? Math.abs((x - a.x) / dx) : 1, fy = dy ? Math.abs((y - a.y) / dy) : 1;
      if (x !== bx && (y === by || fx <= fy)) { x += Math.sign(dx); cells.push({ x, y, dir: dx > 0 ? 'r' : 'l' }); }
      else { y += Math.sign(dy); cells.push({ x, y, dir: dy > 0 ? 'd' : 'u' }); }
    }
  }
  // A gap between lines: no two squares side by side unless they follow on.
  const at = new Map(cells.map((c, i) => [`${c.x},${c.y}`, i]));
  if (at.size !== cells.length) return null;
  for (let i = 0; i < cells.length; i++) for (const [ox, oy] of [[1, 0], [0, 1]]) {
    const j = at.get(`${cells[i].x + ox},${cells[i].y + oy}`);
    if (j !== undefined && Math.abs(j - i) > 1) return null;
  }
  return cells;
}
// Short is a short board, so it stays low (owner, 2026-12-05: "the short
// needs to be more compact in hight. remmeber that this is a short board").
const MAX_ROWS: Record<string, number> = { 'short-loop': 5 };
function shapeLayout(n: number, w: number, h: number, shape: (a: number, b: number) => Pt[], maxRows = 16): Layout | null {
  let best: Layout | null = null;
  for (let cols = 4; cols <= 24; cols++) for (let rows = 4; rows <= maxRows; rows++) {
    const size = Math.min(w / cols, h / rows);
    if (best && size <= best.size) continue;
    for (let a = 0; a <= 1; a += 0.1) for (let b = 0; b <= 1; b += 0.25) {
      const cells = trace(shape(a, b), cols, rows);
      if (cells && cells.length === n) { best = { cols, rows, size, cells }; a = b = 2; }
    }
  }
  return best;
}

// The finish is always at the bottom right (owner, 2026-12-05: "I always want
// the finish to be on the bottom right side, not the left"). A path that ends
// anywhere else is turned end over end (spun half a turn and walked
// backwards), so the same shape finishes in the bottom right corner.
export function finishRight(cells: Cell[], cols: number): Cell[] {
  const rows = Math.max(...cells.map((c) => c.y)) + 1;
  const last = cells[cells.length - 1];
  if (last.x === cols - 1 && last.y === rows - 1) return cells;
  const back = cells.map((c) => ({ x: cols - 1 - c.x, y: rows - 1 - c.y })).reverse();
  const dirOf = (a: { x: number; y: number }, b: { x: number; y: number }): Cell['dir'] => (b.x > a.x ? 'r' : b.x < a.x ? 'l' : b.y > a.y ? 'd' : 'u');
  return back.map((c, i) => ({ ...c, dir: i === 0 ? dirOf(c, back[1] ?? c) : dirOf(back[i - 1], c) }));
}

export type PathId = PatternId | keyof typeof SHAPES;
// Each board length's path (owner, 2026-12-05): "I like long and extra long
// option A"; Medium "i approve the medium"; Short redrawn lower ("the short
// needs to be more compact in hight"). Any other count snakes back and forth.
export const TRAIL_PATH: Record<number, PathId> = { [TRAIL_SPACES.short]: 'short-loop', [TRAIL_SPACES.medium]: 'medium-zig', [TRAIL_SPACES.long]: 'long-a', [TRAIL_SPACES.xlong]: 'xlong-a' };
export function layout(n: number, w: number, h: number, pattern: PathId = TRAIL_PATH[n] ?? 'snake'): Layout {
  if (pattern in SHAPES) { const L = shapeLayout(n, w, h, SHAPES[pattern], MAX_ROWS[pattern]); if (L) return L; pattern = pattern === 'short-loop' ? 'short-a' : 'medium-a'; }
  const pat: PathPattern = PATTERNS[pattern as PatternId];
  let best: Layout | null = null;
  for (let cols = 4; cols <= 22; cols++) {
    const cells = pattern === 'snake' ? walk(n, cols, pat) : finishRight(walk(n, cols, pat), cols);
    const rows = Math.max(...cells.map((c) => c.y)) + 1;
    const size = Math.min(w / cols, h / rows);
    if (!best || size > best.size) best = { cols, rows, size, cells };
  }
  return best!;
}

// The board's squares: all regular (owner, 2026-12-05). The hidden power-ups
// make the board interesting.
export function spaceKinds(n: number, _rnd: Rnd = Math.random): SpaceKind[] {
  return Array.from({ length: n }, () => 'regular');
}

// Hidden power-up squares (teacher, 2026-11-01: no sign of a power-up until
// you land on it): about one in three regular squares, placed at random, never
// side by side. What each one holds is dealt when you land on it (the shared
// dealer: each power-up as often as the others, never the same one twice in a
// row, the Potion super rare), so it always fits the player who finds it.
export function placePowers(kinds: SpaceKind[], rnd: Rnd = Math.random): Set<number> {
  const out = new Set<number>();
  const n = kinds.length;
  // About one in three squares (owner, 2026-12-06, queue 293: "increase
  // frequency of power ups in board game"; was one in four, one in six before).
  const want = Math.max(5, Math.round(n / 3));
  let tries = 0;
  while (out.size < want && tries++ < 500) {
    const i = 2 + Math.floor(rnd() * (n - 4));
    if (kinds[i] !== 'regular' || out.has(i) || out.has(i - 1) || out.has(i + 1)) continue;
    out.add(i);
  }
  return out;
}

// Tornado (teacher, 2026-11-08; owner's chart 2026-12-05): everyone it lifts
// lands evenly spaced along the board, in a random order, and never back on
// their own square. A Shield (or Freeze) keeps a player where they are.
export function tornadoSpots(pos: number[], lifted: boolean[], finish: number, rnd: Rnd = Math.random): number[] {
  const who = pos.map((_, i) => i).filter((i) => lifted[i]);
  if (!who.length) return [...pos];
  const span = finish - 2; // squares 1 .. finish-1
  const step = span / (who.length + 1);
  const spots = who.map((_, k) => Math.max(1, Math.min(finish - 1, Math.round(1 + step * (k + 1)))));
  for (let t = 0; t < 40; t++) {
    const order = [...spots].sort(() => rnd() - 0.5);
    if (who.every((i, k) => order[k] !== pos[i])) return pos.map((p, i) => (lifted[i] ? order[who.indexOf(i)] : p));
  }
  // Every order put someone back home: nudge the clashes one square on.
  return pos.map((p, i) => { if (!lifted[i]) return p; const s = spots[who.indexOf(i)]; return s === p ? Math.min(finish - 1, s + 1) : s; });
}


// Where pieces wait at Start (reviewer P237, 2026-12-05: pieces covered the
// Start arrow): the first empty side of the Start square inside the board,
// left first, then above, below, right (Classic Art Director, 2026-12-06),
// so the arrow always shows. Returns the step from the Start
// square's center, in squares.
export function startNook(L: Layout): { dx: number; dy: number } {
  const s = L.cells[0];
  if (!s) return { dx: 0, dy: 0 };
  const taken = new Set(L.cells.map((c) => `${c.x},${c.y}`));
  for (const [dx, dy] of [[-1, 0], [0, -1], [0, 1], [1, 0]]) {
    const x = s.x + dx, y = s.y + dy;
    if (x >= 0 && y >= 0 && x < L.cols && y < L.rows && !taken.has(`${x},${y}`)) return { dx, dy };
  }
  return { dx: 0, dy: -1 };
}

// The pieces waiting at Start sit inside the empty square beside it (its
// center one square away), sized so the group fits in that square with room
// to spare: never over the Start square or the squares around (Classic Art
// Director, 2026-12-06). Returns each piece's center offset from the Start
// square's center and its size, in squares.
export function startSpot(L: Layout, count: number, slot: number): { x: number; y: number; size: number } {
  const { dx, dy } = startNook(L);
  const n = Math.max(1, count);
  const per = n === 1 ? 1 : n === 2 ? 2 : Math.ceil(Math.sqrt(n));
  const lines = Math.ceil(n / per);
  const size = n === 1 ? 0.6 : n === 2 ? 0.42 : Math.min(0.4, 0.84 / Math.max(per, lines));
  const step = n === 1 ? 0 : size * 1.08;
  // Across the nook's direction the row spreads; along it the lines stack.
  // The last, short row is centered on its own count (Art Director, 2026-12-06:
  // with 3 teams the third piece sat alone in a corner).
  const row = Math.floor(slot / per);
  const inRow = row === lines - 1 ? n - per * (lines - 1) : per;
  const across = ((slot % per) - (inRow - 1) / 2) * step, along = (Math.floor(slot / per) - (lines - 1) / 2) * step;
  return dx !== 0 ? { x: dx + along * dx, y: across, size } : { x: across, y: dy + along * dy, size };
}
