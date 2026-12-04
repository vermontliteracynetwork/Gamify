import type { GameManifest } from '../types';

// Kept apart from the game so the game list loads without loading every game.
export const matchThreeManifest: GameManifest = {
  id: 'match-three',
  name: 'Match Three',
  description: 'Swap pieces to make rows of 3. Answer questions to keep playing.',
  tagline: 'Swap pieces to make rows of three. Answer for more moves.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    // covered/safe measured in the real game (2026-12-04, every this-device way at 1440x900, 1190x540, 820x1180, 1180x820)
    { id: 'background', label: 'Background', width: 1600, height: 1200, hint: 'Behind the board', covered: [{ x: 0.12, y: 0.11, w: 0.62, h: 0.84 }, { x: 0.21, y: 0.04, w: 0.45, h: 0.09 }], safe: { x: 0.24, y: 0.2, w: 0.52, h: 0.6 } },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `tile-${i}`, label: `Piece ${i + 1}`, width: 128, height: 128, hint: 'One of the six pieces you match', color: ['#f2c27b', '#f6a5c0', '#9fd8f0', '#f7b267', '#fbe38a', '#c9a27e'][i] })),
    { id: 'board', label: 'Board', width: 900, height: 900, hint: 'The board the pieces sit on', color: '#ffffff' },
    // Pieces a combo makes (teacher, 2026-11-18: like a wrapped candy), each
    // its own design: a row of 4 makes a line piece, an L or T a bomb, a row
    // of 5 a rainbow.
    { id: 'special-row', label: 'Sideways line piece', width: 128, height: 128, hint: 'Made by 4 in a row. When matched it clears its whole row.' },
    { id: 'special-col', label: 'Up and down line piece', width: 128, height: 128, hint: 'Made by 4 in a column. When matched it clears its whole column.' },
    { id: 'special-burst', label: 'Bomb piece', width: 128, height: 128, hint: 'Made by an L or T shape. When matched it pops everything around it.' },
    { id: 'special-rainbow', label: 'Rainbow piece', width: 128, height: 128, hint: 'Made by 5 in a row. Swap it with any piece to pop all of that kind.' },
    { id: 'cover', label: 'Cover', width: 600, height: 600, hint: 'The picture on the game card' },
  ],
  rounds: { label: 'Rounds', min: 1, max: 10, default: 3 },
  questionsPerBreak: { label: 'Questions each time', min: 1, max: 10, default: 2 },
  items: {
    label: 'Power-ups', hint: 'Sometimes a right answer brings one. Give each one art and a power.', max: 6, width: 256, height: 256,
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
