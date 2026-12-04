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
    // No board sits on this background (owner, 2026-12-04): no black area, and no checks or cut-off marks, so the whole page is usable.
    { id: 'background', label: 'Background', width: 1280, height: 800, hint: 'The scene that fills up (a night sky, the ocean, the savanna)' },
    ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `item-${n}`, label: `Item ${n}`, width: 256, height: 256, hint: 'Something that appears for each right answer (a star, a fish, a giraffe)', ...(n === 1 ? { color: '#ffd166' } : {}) })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Questions', min: 5, max: 30, default: 10 },
  hasCpu: false,
};
