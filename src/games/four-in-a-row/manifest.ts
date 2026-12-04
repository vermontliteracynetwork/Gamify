import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const fourInARowManifest: GameManifest = {
  id: 'four-in-a-row',
  name: 'Four in a Row',
  description: 'Answer right, drop a piece, get four in a row.',
  tagline: 'Answer, then drop your piece. Four in a line wins.',
  modes: ['versus'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone and cut-off box measured in the real game (2026-12-04, every this-device way at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180 and 1180x820): covered is only the board's own shape where it sits on every screen (owner: no panels, scoreboards or trackers), safe is the part every screen shows.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the board', covered: [{ x: 0.297, y: 0.294, w: 0.407, h: 0.467 }], safe: { x: 0.239, y: 0.197, w: 0.521, h: 0.605 } },
    { id: 'board', label: 'Board', width: 1000, height: 860, hint: 'The frame with holes', color: '#4f8fe0' },
    { id: 'piece-1', label: 'Player 1 piece', width: 128, height: 128, hint: 'The first player\'s round piece' },
    { id: 'piece-2', label: 'Player 2 piece', width: 128, height: 128, hint: 'The second player\'s round piece' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  // Power-ups (Golden Rule pass, 2026-10-31): a right answer may bring one;
  // it waits for the player's next turn under the scores.
  items: {
    label: 'Power-ups', hint: 'Sometimes a right answer brings one. Give each one art and a power.', max: 4, width: 256, height: 256,
    abilities: [
      { id: 'double', label: 'Double drop', hint: 'This turn you drop two pieces instead of one.' },
      { id: 'pop', label: 'Pop out', hint: 'Pull the bottom piece out of any column; the pieces above it fall down one space.' },
    ],
    classic: [
      { id: 'classic-double-drop', name: 'Double Drop', ability: 'double', motion: 'bob', image: '/classic/powerups/gem.webp' },
      { id: 'classic-pop-out', name: 'Pop Out', ability: 'pop', motion: 'wiggle', image: '/classic/powerups/key.webp' },
    ],
  },
  hasCpu: true,
};
