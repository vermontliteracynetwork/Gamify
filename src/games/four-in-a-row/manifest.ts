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
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): covered is the UNION of where the board's own shape sits in the real game, measured by playing with this block as its background (never scoreboards, trackers, dice or meters). Everything else on the page is plain space to design on. Re-measured 2026-12-05 (owner: "the background block out placement for four in a row is NOT accurate. ensure that all are accurate"): the rack, its feet and its shadow, in Solo and Share, at 1440x900, 1366x768, 1280x800, 1920x1080, 1190x540 and iPad landscape 1180x820. iPad landscape sets the edges (the rack fills the most of the picture there); laptops show a thin black edge around it. iPad portrait sees only the middle half of the picture, and the rack runs about 2% past the right edge there.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the board', covered: [{ x: 0.09, y: 0.183, w: 0.625, h: 0.757 }] },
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
    width: 256, height: 256,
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
