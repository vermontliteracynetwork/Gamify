import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { scoreboardBackPiece } from '../../theme/colorPieces';

// Kept apart from the game so the game list loads without loading every game.
// Pinball replaced Peg Drop (teacher, 2026-10-31).
export const pinballManifest: GameManifest = {
  id: 'pinball',
  name: 'Pinball',
  description: 'Answer right, pick a lane and launch the ball.',
  modes: ['share', 'versus', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): only the board's own shape is black, the rest is plain space. This game is not listed yet: its area is the earlier laptop and iPad measurement; re-measure it as the union over every size (as the listed games are) before it is listed again.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the table', covered: [{ x: 0.247, y: 0.208, w: 0.308, h: 0.585 }] },
    { id: 'board', label: 'Table', width: 1000, height: 1300, hint: 'The pinball table', color: '#314677' },
    { id: 'ball', label: 'Ball', width: 128, height: 128, hint: 'The pinball', color: '#e7ecf5' },
    { id: 'pocket', label: 'Pocket', width: 128, height: 128, hint: 'A scoring pocket (its points show on top). Pockets get narrower as more are added each round, so keep the picture in the middle', color: '#fdfd94' },
    { id: 'bumper', label: 'Bumper', width: 128, height: 128, hint: 'The round bumpers that light up', color: '#f2735f' },
    { id: 'flipper', label: 'Flipper', width: 256, height: 96, hint: 'The two flippers by the launcher', color: '#fdfd94' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
    // The scoreboard back is a color piece in every game with a scoreboard (owner, 2026-12-05).
    scoreboardBackPiece,
  ],
  rounds: { label: 'Rounds', min: 1, max: 10, default: 5 },
  items: {
    label: 'Power-ups', hint: 'A star the ball grabs brings one. Give each one art and a power.', max: 6, width: 256, height: 256,
    // Classic roles (teacher, 2026-10-31): a theme can redraw and rename each
    // item, but its role stays. Held for the player's next turn.
    abilities: [
      { id: 'double', label: 'Double points', hint: 'The pocket your next ball lands in scores double.' },
      { id: 'super', label: 'Sure shot', hint: 'Your next ball always lands in a scoring pocket, never down the drain.' },
      { id: 'magnet', label: 'Jackpot magnet', hint: 'Your next ball rolls straight to the biggest pocket.' },
      { id: 'bounce', label: 'Bounce bonus', hint: 'Your next ball earns 10 extra points for every bumper or wall it bounces off.' },
      { id: 'mystery', label: 'Mystery points', hint: 'A surprise: you get from 10 to 100 points right away.' },
      { id: 'bonus', label: 'Bonus points', hint: 'Adds points to your score right away.', amount: { label: 'Points', min: 10, max: 200, step: 10, default: 50 } },
    ],
    classic: [
      { id: 'classic-golden-ball', name: 'Golden Ball', ability: 'double', motion: 'sparkle', art: 'golden-ball' },
      { id: 'classic-super-shooter', name: 'Super Shooter', ability: 'super', motion: 'sparkle', art: 'super-shooter' },
      { id: 'classic-jackpot-magnet', name: 'Jackpot Magnet', ability: 'magnet', motion: 'wiggle', art: 'magnet' },
      { id: 'classic-bouncy-ball', name: 'Bouncy Ball', ability: 'bounce', motion: 'bob', art: 'extra-ball' },
      { id: 'classic-mystery-bottle', name: 'Mystery Bottle', ability: 'mystery', motion: 'bob', art: 'bottle' },
    ],
  },
  hasCpu: true,
  borrowedFrom: 'New (teacher design, 2026-10-31); replaces Peg Drop',
};
