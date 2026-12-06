import type { StringKey } from '../i18n/en';

// Every game setting the teacher sets in Create an Activity (owner,
// 2026-12-05: "Every setup choice a game has (board length, exact roll to
// win, rounds, frames and the rest, as each game needs) is set by the teacher
// in Create an Activity for every game, because students never set them").
// Each entry is the game's own setup key (useSavedSetup), its label from the
// game's setup page, and its default, so the teacher's choice lands in the
// game exactly as if it was picked there. They sit behind "Additional
// settings" (owner, 2026-12-05: "Don't overwhelm the teacher").
export type ActivitySetting =
  | { key: string; label: StringKey; kind: 'number'; min: number; max: number; def: number }
  | { key: string; label: StringKey; kind: 'choice'; options: { value: string; label: StringKey }[]; def: string; number?: boolean }
  | { key: string; label: StringKey; kind: 'toggle'; def: boolean };

const num = (key: string, label: StringKey, min: number, max: number, def: number): ActivitySetting => ({ key, label, kind: 'number', min, max, def });

export const ACTIVITY_SETTINGS: Record<string, ActivitySetting[]> = {
  'castle-quest': [
    { key: 'trail', label: 'cq.trail', kind: 'choice', def: 'medium', options: (['short', 'medium', 'long', 'xlong'] as const).map((v) => ({ value: v, label: `cq.trail.${v}` as StringKey })) },
    { key: 'exact', label: 'cq.exact', kind: 'toggle', def: false },
  ],
  'game-show': [
    { key: 'tries', label: 'tb.tries', kind: 'choice', def: '1', options: [{ value: '1', label: 'tb.tries.1' }, { value: '3', label: 'tb.tries.3' }, { value: 'all', label: 'tb.tries.all' }] },
  ],
  'four-in-a-row': [num('perTurn', 'fr.perTurn', 1, 3, 1)],
  'match-three': [
    num('rounds', 'bm.rounds', 1, 10, 3), num('moves', 'bm.movesEach', 2, 6, 3), num('perBreak', 'bm.perBreak', 1, 5, 1),
    { key: 'size', label: 'bm.size', kind: 'choice', number: true, def: '7', options: [{ value: '6', label: 'bm.size.small' }, { value: '7', label: 'bm.size.medium' }, { value: '8', label: 'bm.size.big' }] },
  ],
  'bubble-pop': [num('roundCount', 'bp.rounds', 3, 20, 10), num('shotsPerRound', 'bp.shotsEach', 1, 5, 3), num('perBreak', 'bp.perBreak', 1, 5, 1)],
  googler: [num('drops', 'gg.drops', 2, 10, 4), num('perBreak', 'gg.perBreak', 1, 5, 1)],
  bowling: [num('frames', 'sb.frames', 1, 30, 10)],
  pinball: [num('rounds', 'pb.rounds', 1, 20, 10), num('questions', 'pb.questions', 1, 5, 1)],
  'lunch-rush': [num('turns', 'rh.turnsSolo', 2, 15, 6)],
  'road-hop': [num('turns', 'rh.turnsSolo', 2, 15, 6)],
  'question-tracker': [num('rounds', 'practice.rounds', 5, 30, 10)],
  flashcards: [num('cards', 'fc.cards', 5, 30, 10)],
  'farm-grow': [num('days', 'fg.days', 4, 10, 6), num('perBreak', 'fg.perBreak', 1, 4, 1)],
  'memory-match': [{ key: 'pairs', label: 'mm.pairs', kind: 'choice', number: true, def: '8', options: [{ value: '6', label: 'mm.pairs' }, { value: '8', label: 'mm.pairs' }, { value: '10', label: 'mm.pairs' }] }],
  'match-up': [
    { key: 'pairs', label: 'mu.pairs', kind: 'choice', number: true, def: '5', options: ['4', '5', '6'].map((v) => ({ value: v, label: 'mu.pairs' as StringKey })) },
    { key: 'rounds', label: 'mu.rounds', kind: 'choice', number: true, def: '2', options: ['1', '2', '3'].map((v) => ({ value: v, label: 'mu.rounds' as StringKey })) },
  ],
  'cast-catch': [num('casts', 'cc.casts', 3, 30, 10)],
};

// Homework is one player (owner, 2026-12-05): the way each game's own setup
// says "one player" or "against the computer".
export const HOMEWORK_FIXED: Record<string, Record<string, unknown>> = {
  bowling: { who: 'solo' }, pinball: { who: 'solo' }, 'lunch-rush': { who: 'solo' }, 'road-hop': { who: 'solo' },
  'castle-quest': { who: 'versus' }, 'game-show': { who: 'versus' }, 'memory-match': { players: 'solo' },
  'cast-catch': { endBy: 'casts' },
};

// The defaults, as each game starts them.
export function settingDefaults(gameId: string): Record<string, unknown> {
  return Object.fromEntries((ACTIVITY_SETTINGS[gameId] ?? []).map((s) => [s.key, s.kind === 'choice' && s.number ? Number(s.def) : s.def]));
}
