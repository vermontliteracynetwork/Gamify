import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { scoreboardBackPiece } from '../../theme/colorPieces';

// Kept apart from the game so the game list loads without loading every game.
export const fourInARowManifest: GameManifest = {
  id: 'four-in-a-row',
  name: 'Four in a Row',
  description: 'Answer right, drop a piece, get four in a row.',
  tagline: 'Answer, then drop your piece. Four in a line wins.',
  modes: ['versus'],
  questionKinds: ['mc'],
  themePieces: [
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the board' },
    { id: 'board', label: 'Game board color', width: 1000, height: 860, hint: 'The color of the big board that holds the pieces, like the scoreboard back (owner, 2026-12-06)', color: '#4ba3e8', colorOnly: true },
    { id: 'piece-1', label: 'Player 1 piece', width: 128, height: 128, hint: 'The first player\'s round piece' },
    { id: 'piece-2', label: 'Player 2 piece', width: 128, height: 128, hint: 'The second player\'s round piece' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
    // The scoreboard back is a color piece in every game with a scoreboard (owner, 2026-12-05).
    scoreboardBackPiece,
  ],
  // No power-ups (owner, 2026-12-05 power-up chart): no items block, so
  // the setup menu, How to Play and the Theme Builder show none.
  hasCpu: true,
};
