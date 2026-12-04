import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const memoryMatchManifest: GameManifest = {
  id: 'memory-match',
  name: 'Memory Match',
  description: 'Flip two cards to match a question with its answer.',
  modes: ['solo', 'versus'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone and cut-off box measured in the real game (2026-12-04, every this-device way at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180 and 1180x820): covered is only the board's own shape where it sits on every screen (owner: no panels, scoreboards or trackers), safe is the part every screen shows.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the cards', covered: [{ x: 0.295, y: 0.298, w: 0.41, h: 0.309 }], safe: { x: 0.239, y: 0.197, w: 0.521, h: 0.605 } },
    { id: 'card-back', label: 'Card back', width: 300, height: 225, hint: 'What every card looks like face down', color: '#b4c4fb' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  hasCpu: true,
};
