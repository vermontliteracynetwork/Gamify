import type { GameManifest } from '../types';

// Kept apart from the game so the game list loads without loading every game.
export const flashcardsManifest: GameManifest = {
  id: 'flashcards',
  name: 'Flashcards',
  description: 'Study at your own pace: flip a card, then say if you knew it. Cards you miss come back.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    // covered/safe measured in the real game (2026-12-04, every this-device way at 1440x900, 1190x540, 820x1180, 1180x820)
    { id: 'background', label: 'Background', width: 1600, height: 1200, hint: 'Behind the cards', covered: [{ x: 0.26, y: 0.05, w: 0.48, h: 0.56 }], safe: { x: 0.24, y: 0.2, w: 0.52, h: 0.6 } },
    { id: 'card-front', label: 'Card front', width: 800, height: 500, hint: 'The question side of each card', color: '#fbfcf8' },
    { id: 'card-back', label: 'Card back', width: 800, height: 500, hint: 'The answer side of each card', color: '#fdfd94' },
    { id: 'cover', label: 'Cover', width: 600, height: 600, hint: 'The picture on the game card' },
  ],
  rounds: { label: 'Cards', min: 5, max: 30, default: 10 },
  hasCpu: false,
};
