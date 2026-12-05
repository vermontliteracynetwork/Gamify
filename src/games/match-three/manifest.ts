import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const matchThreeManifest: GameManifest = {
  id: 'match-three',
  name: 'Match Three',
  description: 'Swap pieces to make rows of 3 between questions.',
  tagline: 'Swap pieces to make rows of three. Answer for more moves.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): covered is the UNION of where the board's own shape sits in the real game, measured by playing with this block as its background (never scoreboards, trackers, dice or meters). Everything else on the page is plain space to design on. Re-measured 2026-12-05 (owner: "ensure that all are accurate"): the board panel and its shadow, with and without a held power-up (one pushes the board down), at 1440x900, 1366x768, 1280x800, 1920x1080, 1190x540 and iPad landscape 1180x820. iPad landscape sets the edges; iPad portrait sits inside.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the board', covered: [{ x: 0.207, y: 0.14, w: 0.587, h: 0.8 }] },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `tile-${i}`, label: `Piece ${i + 1}`, width: 128, height: 128, hint: 'One of the six pieces you match', color: ['#f2c27b', '#f6a5c0', '#9fd8f0', '#f7b267', '#fbe38a', '#c9a27e'][i] })),
    { id: 'board', label: 'Board', width: 900, height: 900, hint: 'The board the pieces sit on', color: '#ffffff' },
    // Pieces a combo makes (teacher, 2026-11-18: like a wrapped candy), each
    // its own design: a row of 4 makes a line piece, an L or T a bomb, a row
    // of 5 a rainbow.
    { id: 'special-row', label: 'Sideways line piece', width: 128, height: 128, hint: 'Made by 4 in a row. When matched it clears its whole row.' },
    { id: 'special-col', label: 'Up and down line piece', width: 128, height: 128, hint: 'Made by 4 in a column. When matched it clears its whole column.' },
    { id: 'special-burst', label: 'Bomb piece', width: 128, height: 128, hint: 'Made by an L or T shape. When matched it pops everything around it.' },
    { id: 'special-rainbow', label: 'Rainbow piece', width: 128, height: 128, hint: 'Made by 5 in a row. Swap it with any piece to pop all of that kind.' },
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Rounds', min: 1, max: 10, default: 3 },
  questionsPerBreak: { label: 'Questions each time', min: 1, max: 10, default: 2 },
  items: {
    width: 256, height: 256,
    // Classic roles (teacher, 2026-10-31): held for the next round, listed
    // under the score, gone after it. Themes can redraw and rename them.
    abilities: [
      { id: 'moves', label: 'More moves', hint: 'Gives you extra moves this round.', amount: { label: 'Moves', min: 1, max: 5, step: 1, default: 2 } },
      { id: 'double', label: 'Double points', hint: 'Your next match scores twice the points.' },
      { id: 'blast', label: 'Color blast', hint: 'Pops every piece of one kind on the board at once.' },
      { id: 'shuffle', label: 'Shake up', hint: 'Mixes the board into a brand new one when you are stuck.' },
      { id: 'bonus', label: 'Bonus points', hint: 'Adds points to your score right away.', amount: { label: 'Points', min: 10, max: 300, step: 10, default: 100 } },
    ],
    classic: [
      { id: 'classic-pocket-watch', name: 'Pocket Watch', ability: 'moves', amount: 2, motion: 'wiggle', image: '/classic/powerups/time.webp' },
      { id: 'classic-double-star', name: 'Double Star', ability: 'double', motion: 'sparkle', art: 'double-star' },
      { id: 'classic-fireball', name: 'Lightning', ability: 'blast', motion: 'sparkle', image: '/classic/powerups/fireball.webp' },
      { id: 'classic-tornado', name: 'Tornado', ability: 'shuffle', motion: 'spin', image: '/classic/powerups/tornado.webp' },
      { id: 'classic-prize-bag', name: 'Prize Chest', ability: 'bonus', amount: 100, motion: 'bob', art: 'prize-bag' },
    ],
  },
  hasCpu: false,
  borrowedFrom: 'Dashboard src/routes/student/MatchThree3.tsx and src/lib/matchThree.ts',
};
