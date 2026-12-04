import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const starQuizManifest: GameManifest = {
  id: 'star-quiz',
  name: 'Question Tracker',
  description: 'Every right answer adds an item to the screen until it is full.',
  tagline: 'Every right answer adds an item until the screen is full.',
  modes: ['live', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone and cut-off box measured in the real game (2026-12-04, every this-device way at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180 and 1180x820): covered is only the board's own shape where it sits on every screen (owner: no panels, scoreboards or trackers), safe is the part every screen shows.
    { id: 'background', label: 'Background', width: 1280, height: 800, hint: 'The scene that fills up (a night sky, the ocean, the savanna)', safe: { x: 0.283, y: 0.137, w: 0.434, h: 0.726 } },
    ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `item-${n}`, label: `Item ${n}`, width: 256, height: 256, hint: 'Something that appears for each right answer (a star, a fish, a giraffe)', ...(n === 1 ? { color: '#ffd166' } : {}) })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Questions', min: 5, max: 30, default: 10 },
  hasCpu: false,
};
