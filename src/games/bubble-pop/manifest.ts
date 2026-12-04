import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// The Classic bubbles in the brand brights (approved mockup, owner 2026-11-24):
// Lemon drop, Pink punch, Kelly green, Sky, Grape, Orange paloma.
export const BUBBLE_COLORS = ['#fabe37', '#f055a5', '#22b04a', '#4ba3e8', '#6a45f0', '#ff9b28'];
// The board: Blue crystal, the pastel of Sky (no more navy).
export const BOARD_COLOR = '#bfdff3';

// Kept apart from the game so the game list loads without loading every game.
export const bubblePopManifest: GameManifest = {
  id: 'bubble-pop',
  name: 'Bubble Pop',
  description: 'Answer right to load a shot, then match 3 to pop.',
  tagline: 'Answer to load bubbles, then aim and pop.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone and cut-off box measured in the real game (2026-12-04, every this-device way at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180 and 1180x820): covered is only the board's own shape where it sits on every screen (owner: no panels, scoreboards or trackers), safe is the part every screen shows.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the board', covered: [{ x: 0.354, y: 0.271, w: 0.291, h: 0.505 }], safe: { x: 0.239, y: 0.197, w: 0.521, h: 0.605 } },
    { id: 'board', label: 'Board', width: 1000, height: 1300, hint: 'Behind the bubbles', color: BOARD_COLOR },
    ...BUBBLE_COLORS.map((color, i) => ({ id: `bubble-${i}`, label: `Bubble ${i + 1}`, width: 128, height: 128, hint: 'One of the six bubbles you match', color })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Question breaks', min: 1, max: 10, default: 4 },
  questionsPerBreak: { label: 'Questions each time', min: 1, max: 5, default: 1 },
  items: {
    label: 'Power-ups', hint: 'Sometimes a right answer brings one. Give each one art and a power.', max: 6, width: 256, height: 256,
    abilities: [
      { id: 'shots', label: 'More bubbles', hint: 'Gives you extra bubbles to shoot this round.', amount: { label: 'Bubbles', min: 1, max: 5, step: 1, default: 2 } },
      { id: 'bonus', label: 'Bonus points', hint: 'Adds points to your score right away.', amount: { label: 'Points', min: 10, max: 300, step: 10, default: 100 } },
      { id: 'double', label: 'Double points', hint: 'Every bubble you pop with your next shot counts double.' },
      { id: 'mystery', label: 'Mystery points', hint: 'A surprise: you get from 10 to 100 points right away.' },
    ],
    classic: [
      { id: 'classic-bubble-bundle', name: 'Bubble Bundle', ability: 'shots', amount: 2, motion: 'bob', art: 'extra-bubble' },
      { id: 'classic-prize-bag', name: 'Prize Chest', ability: 'bonus', amount: 100, motion: 'bob', art: 'prize-bag' },
      { id: 'classic-double-star', name: 'Double Star', ability: 'double', motion: 'sparkle', art: 'double-star' },
      { id: 'classic-mystery-box', name: 'Mystery Box', ability: 'mystery', motion: 'bob', image: '/classic/powerups/mystery.webp' },
    ],
  },
  hasCpu: false,
  borrowedFrom: 'Dashboard src/games/bubbleShooter/engine.ts (Bubble Shooter), trimmed and rebuilt',
};
