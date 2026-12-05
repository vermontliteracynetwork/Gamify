// Board Game rules and board (teacher redesign, 2026-11-08): a flat, classic
// board of square spaces that winds back and forth from Start to Finish, like
// a traditional race board game. Answer right, roll, move that many spaces,
// first to the end wins. Every hop lands on one square.

export type SpaceKind = 'regular' | 'lose' | 'again';
export type Power = 'double' | 'x2' | 'tornado' | 'potion' | 'shield';
export const POWERS: Power[] = ['double', 'x2', 'tornado', 'potion', 'shield'];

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

export function layout(n: number, w: number, h: number, pattern: PatternId = 'snake'): Layout {
  const pat: PathPattern = PATTERNS[pattern];
  let best: Layout | null = null;
  for (let cols = 4; cols <= 22; cols++) {
    const cells = pattern === 'snake' ? walk(n, cols, pat) : finishRight(walk(n, cols, pat), cols);
    const rows = Math.max(...cells.map((c) => c.y)) + 1;
    const size = Math.min(w / cols, h / rows);
    if (!best || size > best.size) best = { cols, rows, size, cells };
  }
  return best!;
}

// Lose-a-turn and roll-again squares, scattered (never side by side, never
// in the first or last few squares). Everything else is a regular square.
export function spaceKinds(n: number, rnd: Rnd = Math.random): SpaceKind[] {
  const kinds: SpaceKind[] = Array.from({ length: n }, () => 'regular');
  // About one in seven squares is special: half lose a turn, half roll again.
  const want = Math.max(2, Math.round(n / 14));
  let tries = 0, made = 0;
  while (made < want * 2 && tries++ < 500) {
    const i = 3 + Math.floor(rnd() * (n - 6));
    if (kinds[i] !== 'regular' || kinds[i - 1] !== 'regular' || kinds[i + 1] !== 'regular') continue;
    kinds[i] = made % 2 ? 'again' : 'lose';
    made++;
  }
  return kinds;
}

// Hidden power-up squares (teacher, 2026-11-01: no sign of a power-up until
// you land on it): about one in six regular squares, placed at random.
export function placePowers(kinds: SpaceKind[], allowed: Power[], rnd: Rnd = Math.random): Map<number, Power> {
  const out = new Map<number, Power>();
  if (!allowed.length) return out;
  const n = kinds.length;
  const want = Math.max(3, Math.round(n / 6));
  let tries = 0;
  while (out.size < want && tries++ < 500) {
    const i = 2 + Math.floor(rnd() * (n - 4));
    if (kinds[i] !== 'regular' || out.has(i) || out.has(i - 1) || out.has(i + 1)) continue;
    out.set(i, allowed[0]);
  }
  // Each power as often as the others, in a shuffled order going round and
  // round along the board, so the same one never sits twice in a row
  // (owner, 2026-11-27).
  const order = [...allowed];
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  [...out.keys()].sort((x, y) => x - y).forEach((k, j) => out.set(k, order[j % order.length]));
  return out;
}

// Tornado (teacher, 2026-11-08): everyone it lifts lands evenly spaced along
// the board, in a random order, and never back on their own square.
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

