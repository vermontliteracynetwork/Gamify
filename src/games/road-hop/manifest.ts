import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { scoreboardBackPiece } from '../../theme/colorPieces';

// Kept apart from the game so the game list loads without loading every game.
export const roadHopManifest: GameManifest = {
  id: 'road-hop',
  name: 'Road Hop',
  description: 'Answer right to hop across busy roads.',
  modes: ['share', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // No board sits on this background (owner, 2026-12-04): no black area, and no checks or cut-off marks, so the whole page is usable.
    { id: 'background', label: 'Grass', width: 1000, height: 1300, hint: 'The grass strips', color: '#8fe3a0' },
    { id: 'road', label: 'Road', width: 1000, height: 200, hint: 'The color of the road', color: '#4a4f6a' },
    { id: 'hopper', label: 'Hopper', width: 128, height: 128, hint: 'The one who hops', color: '#9bd35a' },
    { id: 'car', label: 'Car', width: 256, height: 128, hint: 'The color of the first car', color: '#e5635f' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
    // The scoreboard back is a color piece in every game with a scoreboard (owner, 2026-12-05).
    scoreboardBackPiece,
  ],
  rounds: { label: 'Questions', min: 2, max: 15, default: 6 },
  hasCpu: true,
};
