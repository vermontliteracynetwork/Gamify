import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { scoreboardBackPiece } from '../../theme/colorPieces';

// Kept apart from the game so the game list loads without loading every game.
export const lunchRushManifest: GameManifest = {
  id: 'lunch-rush',
  name: 'Lunch Rush',
  description: 'Answer right to serve each guest what they want.',
  modes: ['share', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): only the board's own shape is black, the rest is plain space. This game is not listed yet: its area is the earlier laptop and iPad measurement; re-measure it as the union over every size (as the listed games are) before it is listed again.
    { id: 'background', label: 'Wall', width: 1260, height: 840, hint: 'The wall behind the counter', color: '#fde2c4', covered: [{ x: 0, y: 0.74, w: 1, h: 0.26 }] },
    { id: 'counter', label: 'Counter', width: 1500, height: 300, hint: 'The color of the counter', color: '#ed9d75' },
    { id: 'food-pizza', label: 'Food 1 (pizza)', width: 256, height: 256, hint: 'The first food guests order', color: '#f6c544' },
    { id: 'food-burger', label: 'Food 2 (burger)', width: 256, height: 256, hint: 'The second food guests order', color: '#f39a6b' },
    { id: 'food-icecream', label: 'Food 3 (ice cream)', width: 256, height: 256, hint: 'The third food guests order', color: '#f6a5c0' },
    { id: 'food-carrot', label: 'Food 4 (carrot)', width: 256, height: 256, hint: 'The fourth food guests order', color: '#9bd35a' },
    ...[1, 2, 3].map((n) => ({ id: `guest-${n}`, label: `Guest ${n}`, width: 256, height: 320, hint: 'A guest at the counter, head and shoulders' })),
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
    // The scoreboard back is a color piece in every game with a scoreboard (owner, 2026-12-05).
    scoreboardBackPiece,
  ],
  rounds: { label: 'Questions', min: 2, max: 15, default: 6 },
  items: {
    label: 'Power-ups', hint: 'Sometimes a right answer brings one. Give each one art and a power.', max: 6, width: 256, height: 256,
    abilities: [
      { id: 'serves', label: 'More serves', hint: 'Gives you extra serves this turn.', amount: { label: 'Serves', min: 1, max: 3, step: 1, default: 1 } },
      { id: 'bonus', label: 'Bonus tips', hint: 'Adds tip points to your score right away.', amount: { label: 'Points', min: 1, max: 20, step: 1, default: 5 } },
      { id: 'double', label: 'Double tips', hint: 'Every food you serve this turn earns twice the tips.' },
    ],
    classic: [
      { id: 'classic-extra-plate', name: 'Extra Plate', ability: 'serves', amount: 1, motion: 'bob', art: 'extra-plate' },
      { id: 'classic-tip-jar', name: 'Tip Jar', ability: 'bonus', amount: 5, motion: 'wiggle', art: 'tip-jar' },
      { id: 'classic-double-star', name: 'Double Star', ability: 'double', motion: 'sparkle', art: 'double-star' },
    ],
  },
  hasCpu: true,
};
