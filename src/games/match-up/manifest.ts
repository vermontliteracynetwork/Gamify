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
    // Board zone and cut-off box measured in the real game (2026-12-04, every this-device way at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180 and 1180x820): covered is only the board's own shape where it sits on every screen (owner: no panels, scoreboards or trackers), safe is the part every screen shows.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the tiles', covered: [{ x: 0.254, y: 0.298, w: 0.493, h: 0.459 }], safe: { x: 0.239, y: 0.197, w: 0.521, h: 0.605 } },
    // Measured in the real game (2026-12-04): a tile is about 2.6 to 3.4 times as wide as tall, so 450 x 150 (was 400 x 160).
    { id: 'question-tile', label: 'Question tile', width: 450, height: 150, hint: 'The tiles on the left. Keep the picture in the middle: the words sit on top', color: '#fbfcf8' },
    { id: 'answer-tile', label: 'Answer tile', width: 450, height: 150, hint: 'The tiles on the right. Keep the picture in the middle: the words sit on top', color: '#fdfd94' },
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  hasCpu: false,
};
