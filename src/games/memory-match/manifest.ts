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
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): only the board's own shape is black, the rest is plain space. This game is not listed yet: its area is the earlier laptop and iPad measurement; re-measure it as the union over every size (as the listed games are) before it is listed again.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the cards', covered: [{ x: 0.295, y: 0.298, w: 0.41, h: 0.309 }] },
    { id: 'card-back', label: 'Card back', width: 300, height: 225, hint: 'What every card looks like face down', color: '#b4c4fb' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  hasCpu: true,
};
