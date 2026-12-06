import type { Question } from '../data/types';
import type { ItemSlotsSpec, ThemePieceSpec } from '../theme/types';

// The game module contract (product plan section 7). Every game is a
// plug-in that declares these; nothing about questions lives in the game.

import type { PlayMode } from '../data/types';

export type { PlayMode };

export interface RoundSetting {
  label: string;
  min: number;
  max: number;
  default: number;
}

export interface GameManifest {
  id: string;
  name: string;
  description: string;
  // The one short line on the game's welcome (Universal views 1, approved
  // 2026-11-25); the longer description stays for game cards and guides.
  tagline?: string;
  modes: PlayMode[];
  questionKinds: Question['kind'][];
  // The pieces a theme for this game can design (themes are per game).
  themePieces: ThemePieceSpec[];
  // The game's default power-ups (a theme only renames and retextures them,
  // owner 2026-12-05) and the abilities this game's code can do.
  items?: ItemSlotsSpec;
  rounds?: RoundSetting;
  questionsPerBreak?: RoundSetting;
  // Versus and Share games that can play against a computer player.
  hasCpu: boolean;
  // Where the game plays well (owner, 2026-12-05, queue 241: Game Show is
  // "ipad and computer only, no phones"). Unset means every device; the
  // device check tells teachers on a phone which games need a bigger screen.
  devices?: ('phone' | 'tablet' | 'computer')[];
  // Dashboard file the logic is borrowed from (development plan Part 4A).
  borrowedFrom?: string;
}
