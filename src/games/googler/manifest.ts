import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { DESIGNS } from './googler';
import { chartItems } from '../../engine/powerSpec';

// Kept apart from the game so the game list loads without loading every game.
// Googler (teacher, 2026-11-26): a falling-block puzzle where full rows with a
// googly eye send the eye to a counter. Solo, or Live: Cooperative adds every
// student's eyes up, Competitive ranks the class by eyes collected.
// A tip for each square: make the five easy to tell apart at a glance.
const SQUARE_TIPS = ['Try one bold color.', 'Try a second bold color.', 'Try stripes or dots.', 'Try a pattern in a new color.', 'Try a picture or texture.'];

export const googlerManifest: GameManifest = {
  id: 'googler',
  name: 'Googler',
  description: 'Drop blocks, clear rows and collect the eyes.',
  tagline: 'Drop blocks, clear rows, collect googly eyes.',
  modes: ['solo', 'live'],
  questionKinds: ['mc'],
  themePieces: [
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Behind the game board' },
    { id: 'board', label: 'Game board space', width: 1200, height: 1200, hint: 'The space the blocks fall into. Square, 1 to 1 (the 12 by 12 grid)', color: '#fffaf0' },
    // Five 1:1 squares (owner, 2026-12-06: "the user should create 5 different
    // design/color/pattern 1:1 squares. it is now the googler game only that
    // creates the shape/format of the squares"). The game builds every shape from them.
    ...DESIGNS.map((d, i) => ({ id: d.id, label: d.name, width: 128, height: 128, hint: `A perfect square, 1:1. The game builds every block shape from your squares. ${SQUARE_TIPS[i]}`, color: d.color })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Drops before questions', min: 2, max: 10, default: 4 },
  questionsPerBreak: { label: 'Questions each time', min: 1, max: 5, default: 1 },
  // The owner's power-up chart (2026-12-05): Double Star, Wheel, Tornado,
  // Shield and Prize Chest, the one Classic picture and name for each.
  items: chartItems(['double', 'spinner', 'tornado', 'shield', 'chest'], {
    double: 'Your next rows earn double XP.',
    tornado: 'Mixes up every piece.',
    shield: 'Stops the next new row.',
  }),
  hasCpu: false,
};
