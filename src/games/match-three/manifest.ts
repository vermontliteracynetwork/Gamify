import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { chartItems } from '../../engine/powerSpec';

// Kept apart from the game so the game list loads without loading every game.
export const matchThreeManifest: GameManifest = {
  id: 'match-three',
  name: 'Match Three',
  description: 'Swap pieces to make rows of 3 between questions.',
  tagline: 'Swap pieces to make rows of three. Answer for more moves.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the board' },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `tile-${i}`, label: `Piece ${i + 1}`, width: 128, height: 128, hint: 'One of the six pieces you match', color: ['#f2c27b', '#f6a5c0', '#9fd8f0', '#f7b267', '#fbe38a', '#c9a27e'][i] })),
    { id: 'board', label: 'Board', width: 900, height: 900, hint: 'The board the pieces sit on', color: '#ffffff' },
    // Pieces a combo makes (teacher, 2026-11-18: like a wrapped candy), each
    // its own design: a row of 4 makes a line piece, an L or T a bomb, a row
    // of 5 a rainbow. One picture for the row and column piece; labels in her
    // words (owner, 2026-12-05: "Special Piece: 4 in a row/column").
    { id: 'special-row', label: 'Special Piece: 4 in a row/column', width: 128, height: 128, hint: 'Tap it, or match next to it, to clear the whole row or column it was made in.' },
    { id: 'special-burst', label: 'Special Piece: 5 in an L or T', width: 128, height: 128, hint: 'Tap it, or match next to it, to pop the 8 pieces around it, twice.' },
    { id: 'special-rainbow', label: 'Special Piece: 5 in a straight line', width: 128, height: 128, hint: 'Tap it, or match next to it, to pop every piece of one kind.' },
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Rounds', min: 1, max: 10, default: 3 },
  questionsPerBreak: { label: 'Questions each time', min: 1, max: 10, default: 2 },
  // The power-up chart (owner, 2026-12-05): exactly Double Star and Tornado.
  items: chartItems(['double', 'tornado'], {
    double: 'Your next match counts double.',
    tornado: 'Mixes up the pieces.',
  }),
  hasCpu: false,
  borrowedFrom: 'Dashboard src/routes/student/MatchThree3.tsx and src/lib/matchThree.ts',
};
