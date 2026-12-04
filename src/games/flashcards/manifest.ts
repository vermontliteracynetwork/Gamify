import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const flashcardsManifest: GameManifest = {
  id: 'flashcards',
  name: 'Flashcards',
  description: 'Flip a card, say if you knew it, and missed cards come back.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): only the board's own shape is black, the rest is plain space. This game is not listed yet: its area is the earlier laptop and iPad measurement; re-measure it as the union over every size (as the listed games are) before it is listed again.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the cards', covered: [{ x: 0.285, y: 0.288, w: 0.429, h: 0.179 }] },
    { id: 'card-front', label: 'Card front', width: 800, height: 500, hint: 'The question side of each card', color: '#fbfcf8' },
    { id: 'card-back', label: 'Card back', width: 800, height: 500, hint: 'The answer side of each card', color: '#fdfd94' },
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Cards', min: 5, max: 30, default: 10 },
  hasCpu: false,
};
