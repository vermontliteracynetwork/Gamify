import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { scoreboardBackPiece } from '../../theme/colorPieces';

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
    // The scoreboard back is a color piece in every game with a scoreboard (owner, 2026-12-05).
    scoreboardBackPiece,
  ],
  rounds: { label: 'Frames', min: 1, max: 10, default: 3 },
  items: {
    width: 256, height: 256,
    // Classic roles (teacher, 2026-10-31): held for the player's next turn,
    // shown under the scores, gone after that turn. Themes can redraw them.
    abilities: [
      { id: 'double', label: 'Double points', hint: 'The pins you knock down on your next roll count double.' },
      { id: 'magnet', label: 'Pin magnet', hint: 'Your next ball pulls nearby pins toward it, so more of them fall.' },
      { id: 'twister', label: 'Pin twister', hint: 'The pins shake and wobble right away; any that tip over count as your points.' },
      { id: 'bumpers', label: 'Bumper rails', hint: 'Rails pop up along both gutters, so your next roll cannot be a gutter ball.' },
      { id: 'mega', label: 'Mega ball', hint: 'Your next ball is twice as big, so it is much easier to hit lots of pins.' },
      { id: 'mystery', label: 'Mystery points', hint: 'A surprise: you get from 1 to 10 points right away.' },
    ],
    classic: [
      { id: 'classic-golden-pin', name: 'Golden Pin', ability: 'double', motion: 'sparkle', art: 'golden-pin' },
      { id: 'classic-pin-magnet', name: 'Pin Magnet', ability: 'magnet', motion: 'wiggle', image: '/classic/powerups/magnet.webp' },
      { id: 'classic-bumper-rails', name: 'Bumper Rails', ability: 'bumpers', motion: 'bob', image: '/classic/powerups/shield.webp' },
      { id: 'classic-fireball', name: 'Lightning Ball', ability: 'mega', motion: 'sparkle', image: '/classic/powerups/fireball.webp' },
      { id: 'classic-pin-twister', name: 'Pin Twister', ability: 'twister', motion: 'spin', image: '/classic/powerups/tornado.webp' },
      { id: 'classic-mystery-box', name: 'Mystery Box', ability: 'mystery', motion: 'bob', image: '/classic/powerups/mystery.webp' },
    ],
  },
  hasCpu: true,
  borrowedFrom: 'Dashboard src/games/spaceBowling/logic.ts (Bowling), rebuilt flat',
};
