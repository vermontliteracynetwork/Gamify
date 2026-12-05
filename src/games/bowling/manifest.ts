import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { chartItems } from '../../engine/powerSpec';

// Kept apart from the game so the game list loads without loading every game.
export const bowlingManifest: GameManifest = {
  id: 'bowling',
  name: 'Bowling',
  description: 'Answer right, aim and roll for a strike.',
  tagline: 'Answer right to roll. Knock down the most pins.',
  modes: ['share', 'versus', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    { id: 'background', label: 'Background', width: 1000, height: 1300, hint: 'The alley wall behind the lane' },
    { id: 'lane', label: 'Lane', width: 800, height: 1000, hint: 'The color of the lane', color: '#ffd9b3' },
    { id: 'pin', label: 'Pin', width: 64, height: 200, hint: 'One pin (a picture, or just its color)', color: '#fffaf0' },
    // Up to 10 balls, each in a round frame; a player's ball is their icon
    // too (teacher, 2026-11-01). Balls left blank stay Classic.
    ...Array.from({ length: 10 }, (_, i) => ({ id: `ball-${i + 1}`, label: `Ball ${i + 1}`, width: 256, height: 256, hint: i === 0 ? 'A bowling ball. Each player picks a ball; it is the ball they roll and their icon' : `Bowling ball ${i + 1} (leave it blank to keep a Classic ball)` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Frames', min: 1, max: 30, default: 10 },
  // The power-up chart (owner, 2026-12-05): Classic items from powerSpec, one
  // name and picture per action in every game. Held ones wait for the player's
  // next turn under the scores (teacher, 2026-10-31); Lightning strikes right away.
  items: chartItems(['double', 'spinner', 'shield', 'lightning', 'potion'], {
    double: 'The pins you knock down on your next roll count double.',
    spinner: 'Spin a wheel of power-ups and get the one it lands on.',
    shield: 'Bumpers pop up along the gutters, so your next roll cannot be a gutter ball.',
    lightning: 'Takes away some XP right away.',
    potion: 'Super rare: Double Star and Shield at once.',
  }),
  hasCpu: true,
  borrowedFrom: 'Dashboard src/games/spaceBowling/logic.ts (Bowling), rebuilt flat',
};
