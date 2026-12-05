import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { chartItems } from '../../engine/powerSpec';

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
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the board' },
    { id: 'board', label: 'Board', width: 1000, height: 1300, hint: 'Behind the bubbles', color: BOARD_COLOR },
    ...BUBBLE_COLORS.map((color, i) => ({ id: `bubble-${i}`, label: `Bubble ${i + 1}`, width: 128, height: 128, hint: 'One of the six bubbles you match', color })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Question breaks', min: 1, max: 10, default: 4 },
  questionsPerBreak: { label: 'Questions each time', min: 1, max: 5, default: 1 },
  // The power-up chart (owner, 2026-12-05): exactly Tornado.
  items: chartItems(['tornado'], { tornado: 'Mixes up all the bubbles on the board.' }),
  hasCpu: false,
  borrowedFrom: 'Dashboard src/games/bubbleShooter/engine.ts (Bubble Shooter), trimmed and rebuilt',
};
