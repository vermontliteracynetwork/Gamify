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
    // Board zone and cut-off box measured in the real game (2026-12-04, every this-device way at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180 and 1180x820): covered is only the board's own shape where it sits on every screen (owner: no panels, scoreboards or trackers), safe is the part every screen shows.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the cards', covered: [{ x: 0.285, y: 0.288, w: 0.429, h: 0.179 }], safe: { x: 0.239, y: 0.197, w: 0.521, h: 0.605 } },
    { id: 'card-front', label: 'Card front', width: 800, height: 500, hint: 'The question side of each card', color: '#fbfcf8' },
    { id: 'card-back', label: 'Card back', width: 800, height: 500, hint: 'The answer side of each card', color: '#fdfd94' },
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Cards', min: 5, max: 30, default: 10 },
  hasCpu: false,
};
