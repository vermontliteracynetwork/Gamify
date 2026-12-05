import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const bowlingManifest: GameManifest = {
  id: 'bowling',
  name: 'Bowling',
  description: 'Answer right, aim and roll for a strike.',
  tagline: 'Answer right to roll. Knock down the most pins.',
  modes: ['share', 'versus', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): covered is the UNION of where the board's own shape sits in the real game, measured by playing with this block as its background (never scoreboards, trackers, dice or meters). Everything else on the page is plain space to design on. Re-measured 2026-12-05 (owner: "ensure that all are accurate"): the lane, its gutter rails and the standing pins, in Solo, Versus and Share, at 1440x900, 1366x768, 1280x800, 1920x1080, 1190x540 and iPad landscape 1180x820, drawn as thin steps that follow the lane's slant. Laptops and iPad landscape see only the middle band of this tall picture and the lane runs off the bottom of the screen; below that band the steps follow the lane as iPad portrait shows it, down to the bottom edge.
    { id: 'background', label: 'Background', width: 1000, height: 1300, hint: 'The alley wall behind the lane', covered: [{ x: 0.378, y: 0.325, w: 0.244, h: 0.045 }, { x: 0.354, y: 0.37, w: 0.292, h: 0.05 }, { x: 0.331, y: 0.42, w: 0.338, h: 0.05 }, { x: 0.306, y: 0.47, w: 0.388, h: 0.05 }, { x: 0.277, y: 0.52, w: 0.446, h: 0.05 }, { x: 0.249, y: 0.57, w: 0.502, h: 0.05 }, { x: 0.22, y: 0.62, w: 0.56, h: 0.05 }, { x: 0.204, y: 0.67, w: 0.592, h: 0.05 }, { x: 0.187, y: 0.72, w: 0.626, h: 0.05 }, { x: 0.168, y: 0.77, w: 0.664, h: 0.05 }, { x: 0.148, y: 0.82, w: 0.704, h: 0.05 }, { x: 0.129, y: 0.87, w: 0.742, h: 0.05 }, { x: 0.114, y: 0.92, w: 0.772, h: 0.04 }, { x: 0.098, y: 0.96, w: 0.804, h: 0.04 }] },
    { id: 'lane', label: 'Lane', width: 800, height: 1000, hint: 'The color of the lane', color: '#ffd9b3' },
    { id: 'pin', label: 'Pin', width: 64, height: 200, hint: 'One pin (a picture, or just its color)', color: '#fffaf0' },
    // Up to 10 balls, each in a round frame; a player's ball is their icon
    // too (teacher, 2026-11-01). Balls left blank stay Classic.
    ...Array.from({ length: 10 }, (_, i) => ({ id: `ball-${i + 1}`, label: `Ball ${i + 1}`, width: 256, height: 256, hint: i === 0 ? 'A bowling ball. Each player picks a ball; it is the ball they roll and their icon' : `Bowling ball ${i + 1} (leave it blank to keep a Classic ball)` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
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
