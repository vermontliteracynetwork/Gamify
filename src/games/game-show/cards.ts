import { POTION_CHANCE } from '../../engine/powerSpec';
import type { ThemeItem } from '../../theme/types';

// Surprise cards for Game Show: mostly points, some power-ups (the chart's
// Classic power-ups, owner 2026-12-05). No card ever takes a team below zero.
export type CardKind = { kind: 'points'; points: number; lucky?: boolean; golden?: boolean } | { kind: 'power'; item: ThemeItem };

// Lines a team just filled (teacher, 2026-11-01: "fill a whole row or column,
// you get 10 bonus points"): how many full rows and columns through card `i`
// are all turned over and all won by the team that won card `i`.
export function linesFilled(cards: { open: boolean; by?: number }[], cols: number, i: number): number {
  const rows = Math.ceil(cards.length / cols);
  const mine = cards[i]?.by;
  if (mine === undefined || !cards[i].open) return 0;
  const r = Math.floor(i / cols), c = i % cols;
  const owned = (k: number) => cards[k]?.open && cards[k].by === mine;
  const row = Array.from({ length: cols }, (_, k) => r * cols + k).every(owned);
  const col = Array.from({ length: rows }, (_, k) => k * cols + c).every(owned);
  return (row ? 1 : 0) + (col ? 1 : 0);
}

// Card boards come as grids (teacher, 2026-10-26: "show the number of cards
// as a grid size").
export const CARD_GRIDS = [
  { cols: 4, rows: 3 }, { cols: 4, rows: 4 }, { cols: 5, rows: 4 }, { cols: 5, rows: 5 }, { cols: 6, rows: 6 },
];
export const gridFor = (count: number) => CARD_GRIDS.find((g) => g.cols * g.rows === count) ?? CARD_GRIDS[0];

// About one power-up per five cards. Each power-up shows up as often as the
// others, and two cards side by side never hold the same one (owner, 2026-11-27).
// The Potion is super rare (owner, 2026-12-05): at most one Potion card, and
// only as often as the shared dealer would keep one (POTION_CHANCE).
export const CARD_POINTS = [10, 20, 30, 40, 50];
export function dealCards(count: number, rand: () => number = Math.random, items: ThemeItem[] = []): CardKind[] {
  const nPowers = items.length ? Math.min(Math.floor(count / 3), Math.max(items.length, Math.round(count / 5))) : 0;
  const deck: CardKind[] = [];
  for (let i = 0; i < count; i++) deck.push({ kind: 'points', points: CARD_POINTS[Math.floor(rand() * CARD_POINTS.length)] });
  // Shuffle where the power cards sit, then hand them the items in a
  // shuffled order, round and round, in board order.
  const spots = Array.from({ length: count }, (_, i) => i);
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const potions = items.filter((it) => it.ability === 'potion');
  const others = items.filter((it) => it.ability !== 'potion');
  const order = others.length ? [...others] : potions;
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const at = spots.slice(0, nPowers).sort((a, b) => a - b);
  at.forEach((p, k) => { deck[p] = { kind: 'power', item: order[k % order.length] }; });
  if (potions.length && others.length && at.length && rand() < 1 - (1 - POTION_CHANCE / items.length) ** at.length) {
    deck[at[Math.floor(rand() * at.length)]] = { kind: 'power', item: potions[0] };
  }
  return deck;
}

// Tornado (owner, 2026-12-05): "every card not turned over yet moves to a new
// spot (it can land where cards were already turned over)". Returns where each
// spot's card now comes from: from[j] is the old spot of the card now at j.
// Closed cards take random spots anywhere on the board, each a new one when
// it can be; the turned-over (empty) spots fill the rest.
export function whirl(closed: boolean[], rand: () => number = Math.random): number[] {
  const n = closed.length;
  const mine = closed.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
  const rest = closed.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  const shuffle = (a: number[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  let to: number[] = [];
  for (let k = 0; k < 30; k++) {
    to = shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, mine.length);
    if (to.every((s, i) => s !== mine[i])) break;
  }
  const from = new Array<number>(n).fill(-1);
  to.forEach((s, i) => { from[s] = mine[i]; });
  let r = 0;
  for (let j = 0; j < n; j++) if (from[j] < 0) from[j] = rest[r++];
  return from;
}

export const GRID_POINTS = [100, 200, 300, 400, 500];
