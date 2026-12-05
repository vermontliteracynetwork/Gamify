import type { ThemeItem } from '../theme/types';

// The power-up chart is the spec (owner, 2026-12-05: "we're designing this doc
// right now, and then this is going to be used as the expectation and the
// edits to make to all games"; https://claude.ai/artifact/JnKcnCujJQVQMqmbuwbDAi).
// One Classic picture = one action in every game. The shared rules live here
// so every game plays them the same way.

// Every power-up's action, one per Classic picture.
export type PowerAction = 'double' | 'mystery' | 'spinner' | 'gems' | 'dice' | 'freeze' | 'tornado' | 'shield' | 'lightning' | 'potion' | 'chest';

// Good power-ups help you right away. The Potion only gives these (owner,
// 2026-12-05: "they both must be positive power-ups"; it leaves out Tornado,
// the Wheel and the Prize Chest).
const NOT_GOOD = new Set<string>(['lightning', 'freeze', 'tornado', 'spinner', 'chest', 'potion']);
export const isGood = (it: { ability: string }) => !NOT_GOOD.has(it.ability);

const shuffle = <T,>(a: T[], rand: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Lightning (owner, 2026-12-05): "takes away XP in intervals of 5, 10, 15, 20,
// 25, 50, 60, 75, 90, and 100. Never goes less than 0. And the lightning
// setback would never reduce a player's total to less than 25% of the player
// who is ahead of them on the leaderboard directly. And in the case that it
// would do so, even with the lowest interval of XP setback, it shouldn't be
// shown." The leader (nobody ahead) is only kept from going below 0.
export const LIGHTNING_STEPS = [5, 10, 15, 20, 25, 50, 60, 75, 90, 100] as const;
// The XP of the player just ahead of `mine` on the leaderboard, or null.
export function justAhead(mine: number, others: number[]): number | null {
  const above = others.filter((s) => s > mine);
  return above.length ? Math.min(...above) : null;
}
export function lightningSteps(mine: number, ahead: number | null): number[] {
  const floor = Math.max(0, ahead === null ? 0 : Math.ceil(ahead * 0.25));
  return LIGHTNING_STEPS.filter((s) => mine - s >= floor);
}
// How much this Lightning takes, or null when it must not be shown.
export function lightningAmount(mine: number, others: number[], rand: () => number = Math.random): number | null {
  const ok = lightningSteps(mine, justAhead(mine, others));
  return ok.length ? ok[Math.floor(rand() * ok.length)] : null;
}

// Bag O' Gems (owner, 2026-12-05): "a surprise amount ... always be a positive
// amount ... evenly distributed between all of the players ... maybe 300 ...
// divided by the number of players"; "round down to divide evenly". Never in
// Solo, not even against the computer.
export function gemsBag(rand: () => number = Math.random): number {
  return 250 + Math.floor(rand() * 11) * 10; // 250 to 350
}
export const gemsShare = (total: number, players: number) => Math.floor(total / Math.max(1, players));

// Wheel (owner, 2026-12-05): "a power-up spinner, never amount of points. It
// is always a spinner that has 3 to 5 power-ups on it". It never holds itself,
// the Potion (super rare) or the Prize Chest.
export function wheelChoices(items: ThemeItem[], rand: () => number = Math.random): ThemeItem[] {
  const pool = items.filter((it) => !['spinner', 'potion', 'chest'].includes(it.ability));
  const n = Math.min(pool.length, 3 + Math.floor(rand() * 3));
  return shuffle(pool, rand).slice(0, n);
}

// Prize Chest (owner, 2026-12-05): "You get to choose between 3 power-up
// options." Choices are power-ups you would want: never Lightning or Freeze,
// and never the Chest, the Wheel or the Potion.
export function chestChoices(items: ThemeItem[], rand: () => number = Math.random): ThemeItem[] {
  const pool = items.filter((it) => !['chest', 'spinner', 'potion', 'lightning', 'freeze'].includes(it.ability));
  return shuffle(pool, rand).slice(0, 3);
}

// Potion (owner, 2026-12-05): "super rare and allows you to use 2 power-ups at
// once. Those power-ups should be random and they both must be positive."
export const POTION_CHANCE = 0.2; // a dealt Potion is kept only this often
export function potionPair(items: ThemeItem[], rand: () => number = Math.random): ThemeItem[] {
  return shuffle(items.filter(isGood), rand).slice(0, 2);
}

// Double Star (owner, 2026-12-05): "the total number of XP is shown in text,
// and then it should like duplicate that number, showing side by side, left
// and right ... slam together in the middle, and then the number flashes to
// the total sum, and then that number gets ticked up within their XP."
// See DoubleSlam in PowerShows.tsx.

// The one Classic power-up for each action (owner, 2026-12-05: "classic
// power-ups cannot have different names"). Every game's manifest takes its
// Classic power-ups from here, so the name, picture and motion match.
export const CLASSIC: Record<PowerAction, ThemeItem> = {
  double: { id: 'classic-double', name: 'Double Star', ability: 'double', motion: 'sparkle', art: 'double-star' },
  mystery: { id: 'classic-mystery', name: 'Mystery Box', ability: 'mystery', motion: 'wiggle', amount: 100 },
  spinner: { id: 'classic-spinner', name: 'Wheel', ability: 'spinner', motion: 'spin', art: 'spin-wheel' },
  gems: { id: 'classic-gems', name: "Bag O' Gems", ability: 'gems', motion: 'sparkle', art: 'gem-pouch' },
  dice: { id: 'classic-dice', name: 'Two Dice', ability: 'dice', motion: 'wiggle', art: 'two-dice' },
  freeze: { id: 'classic-freeze', name: 'Freeze', ability: 'freeze', motion: 'wiggle' },
  tornado: { id: 'classic-tornado', name: 'Tornado', ability: 'tornado', motion: 'wiggle', art: 'twister' },
  shield: { id: 'classic-shield', name: 'Shield', ability: 'shield', motion: 'sparkle', art: 'round-shield' },
  lightning: { id: 'classic-lightning', name: 'Lightning', ability: 'lightning', motion: 'wiggle' },
  potion: { id: 'classic-potion', name: 'Potion', ability: 'potion', motion: 'bob', art: 'magic-potion' },
  chest: { id: 'classic-chest', name: 'Prize Chest', ability: 'chest', motion: 'bob', art: 'prize-bag' },
};
// The hint for each action, shown in menus and How to Play ("you", "XP").
// Short and simple, like a sticker label (owner, 2026-12-05: "Like double star
// says your XP doubles ... it needs to be short. And don't ever include a tag
// like not ever in solo. Just don't include it in solo").
export const HINT: Record<PowerAction, string> = {
  double: 'Your XP doubles.',
  mystery: 'Surprise gift of XP.',
  spinner: 'Spin for a power-up.',
  gems: 'Surprise XP shared between players.',
  dice: 'Roll 2 dice and add the score.',
  freeze: 'Skip your next turn.',
  tornado: 'Mixes everything up.',
  shield: 'Keeps you safe.',
  lightning: 'Takes away some XP.',
  potion: 'Two power-ups at once!',
  chest: 'Pick 1 of 3 power-ups.',
};
export const LABEL: Record<PowerAction, string> = {
  double: 'Double Star', mystery: 'Mystery Box', spinner: 'Wheel', gems: "Bag O' Gems", dice: 'Two Dice', freeze: 'Freeze',
  tornado: 'Tornado', shield: 'Shield', lightning: 'Lightning', potion: 'Potion', chest: 'Prize Chest',
};
// A manifest's items block from a list of actions, with per-game hints.
export function chartItems(actions: PowerAction[], hints: Partial<Record<PowerAction, string>> = {}, extra?: { abilities: { id: string; label: string; hint: string }[]; classic: ThemeItem[] }) {
  return {
    width: 256, height: 256,
    abilities: [...actions.map((a) => ({ id: a, label: LABEL[a], hint: hints[a] ?? HINT[a] })), ...(extra?.abilities ?? [])],
    classic: [...actions.map((a) => CLASSIC[a]), ...(extra?.classic ?? [])],
  };
}
