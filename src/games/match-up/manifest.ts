import type { GameManifest } from '../types';

// Kept apart from the game so the game list loads without loading every game.
export const matchUpManifest: GameManifest = {
  id: 'match-up',
  name: 'Match Up',
  description: 'Tap a question, then tap its answer.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    // covered/safe measured in the real game (2026-12-04, every this-device way at 1440x900, 1190x540, 820x1180, 1180x820)
    { id: 'background', label: 'Background', width: 1600, height: 1200, hint: 'Behind the tiles', covered: [{ x: 0.21, y: 0.09, w: 0.58, h: 0.83 }], safe: { x: 0.24, y: 0.2, w: 0.52, h: 0.6 } },
    // Measured in the real game (2026-12-04): a tile is about 2.6 to 3.4 times as wide as tall, so 450 x 150 (was 400 x 160).
    { id: 'question-tile', label: 'Question tile', width: 450, height: 150, hint: 'The tiles on the left. Keep the picture in the middle: the words sit on top', color: '#fbfcf8' },
    { id: 'answer-tile', label: 'Answer tile', width: 450, height: 150, hint: 'The tiles on the right. Keep the picture in the middle: the words sit on top', color: '#fdfd94' },
    { id: 'cover', label: 'Cover', width: 600, height: 600, hint: 'The picture on the game card' },
  ],
  hasCpu: false,
};
