import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { boardBackPiece, scoreboardBackPiece } from '../../theme/colorPieces';

// Kept apart from the game so the game list loads without loading every game.
export const gameShowManifest: GameManifest = {
  id: 'game-show',
  name: 'Game Show',
  description: 'Take turns answering to pick a surprise card.',
  tagline: 'Answer to pick a surprise card. Most points wins.',
  modes: ['share', 'versus'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): covered is the UNION of where the board's own shape sits in the real game, measured with a test background in every way to play at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180, 1180x820 and, where the game runs on phones, 390x844 (never scoreboards, trackers, dice or meters). Everything else on the page is plain space to design on.
    { id: 'background', label: 'Background', width: 1280, height: 720, hint: 'Behind the whole board', covered: [{ x: 0.04, y: 0.17, w: 0.691, h: 0.763 }] },
    // Pattern only (owner, 2026-12-04): the card back is every surprise card and every category grid square, and the point numbers sit on it.
    // No grid square piece in either Game Show (owner, 2026-12-04): the category grid wears the card back.
    { id: 'card-back', label: 'Card back (pattern only)', width: 300, height: 220, hint: 'Pattern only: numbers sit on it. Every surprise card and category square before it is picked', color: '#fdfd94' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
    // Color pieces (owner, 2026-12-05): the board and the scoreboard change size, so each is one color.
    boardBackPiece,
    scoreboardBackPiece,
  ],
  items: {
    label: 'Power-ups', hint: 'Cards that do something special when a team turns them over. Give each one art and a power.', max: 6, width: 256, height: 256,
    abilities: [
      { id: 'double', label: 'Doubles your points', hint: "The team's score doubles" },
      { id: 'bonus', label: 'Bonus points', hint: 'A big prize: adds points to your score right away.', amount: { label: 'Points', min: 10, max: 200, step: 10, default: 100 } },
      // More power-ups (owner, 2026-12-04: "anything that isnt standard point increase would need to be a power up").
      { id: 'mystery', label: 'Mystery points', hint: 'A spin for a surprise number of points, up to the amount.', amount: { label: 'Up to', min: 20, max: 200, step: 10, default: 100 } },
      { id: 'extra', label: 'Another turn', hint: 'The team answers again right away.' },
      { id: 'everyone', label: 'Points for everyone', hint: 'Every team gets the same points. Nobody loses any.', amount: { label: 'Points', min: 10, max: 100, step: 10, default: 20 } },
    ],
    classic: [
      { id: 'classic-double', name: 'Double Star', ability: 'double', motion: 'sparkle', art: 'double-star' },
      { id: 'classic-bonus', name: 'Prize Chest', ability: 'bonus', amount: 100, motion: 'bob', art: 'prize-bag' },
      { id: 'classic-jar', name: 'Treasure Jar', ability: 'bonus', amount: 200, motion: 'bob', art: 'tip-jar' },
      { id: 'classic-spin', name: 'Spin Wheel', ability: 'mystery', amount: 100, motion: 'spin', art: 'spin-wheel' },
      { id: 'classic-again', name: 'Roll Again', ability: 'extra', motion: 'bob', art: 'two-dice' },
      { id: 'classic-gems', name: 'Gems for All', ability: 'everyone', amount: 20, motion: 'sparkle', art: 'gem-pouch' },
    ],
  },
  hasCpu: true,
  borrowedFrom: 'Dashboard team games (Plinko turns) and Baamboozle-style rules, rebuilt',
};
