import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const roadHopManifest: GameManifest = {
  id: 'road-hop',
  name: 'Road Hop',
  description: 'Answer right to hop across busy roads.',
  modes: ['share', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone and cut-off box measured in the real game (2026-12-04, every this-device way at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180 and 1180x820): covered is only the board's own shape where it sits on every screen (owner: no panels, scoreboards or trackers), safe is the part every screen shows.
    { id: 'background', label: 'Grass', width: 1000, height: 1300, hint: 'The grass strips', color: '#8fe3a0', safe: { x: 0, y: 0.325, w: 1, h: 0.349 } },
    { id: 'road', label: 'Road', width: 1000, height: 200, hint: 'The color of the road', color: '#4a4f6a' },
    { id: 'hopper', label: 'Hopper', width: 128, height: 128, hint: 'The one who hops', color: '#9bd35a' },
    { id: 'car', label: 'Car', width: 256, height: 128, hint: 'The color of the first car', color: '#e5635f' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Questions', min: 2, max: 15, default: 6 },
  hasCpu: true,
};
