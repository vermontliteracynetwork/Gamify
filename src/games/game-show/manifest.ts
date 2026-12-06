import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { chartItems } from '../../engine/powerSpec';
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
    { id: 'background', label: 'Background', width: 1280, height: 720, hint: 'Behind the whole board' },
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
  // The power-up chart (owner, 2026-12-05): power-ups are cards on the board
  // and each plays the moment its card turns over.
  items: chartItems(['double', 'mystery', 'spinner', 'gems', 'freeze', 'tornado', 'lightning', 'potion', 'chest'], {
    tornado: 'Closed cards swap spots.',
  }),
  hasCpu: true,
  devices: ['tablet', 'computer'],
  borrowedFrom: 'Dashboard team games (Plinko turns) and Baamboozle-style rules, rebuilt',
};
