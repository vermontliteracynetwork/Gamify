import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const matchUpManifest: GameManifest = {
  id: 'match-up',
  name: 'Match Up',
  description: 'Tap a question, then tap its answer.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): only the board's own shape is black, the rest is plain space. This game is not listed yet: its area is the earlier laptop and iPad measurement; re-measure it as the union over every size (as the listed games are) before it is listed again.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the tiles', covered: [{ x: 0.254, y: 0.298, w: 0.493, h: 0.459 }] },
    // Measured in the real game (2026-12-04): a tile is about 2.6 to 3.4 times as wide as tall, so 450 x 150 (was 400 x 160).
    { id: 'question-tile', label: 'Question tile', width: 450, height: 150, hint: 'The tiles on the left. Keep the picture in the middle: the words sit on top', color: '#fbfcf8' },
    { id: 'answer-tile', label: 'Answer tile', width: 450, height: 150, hint: 'The tiles on the right. Keep the picture in the middle: the words sit on top', color: '#fdfd94' },
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  hasCpu: false,
};
