import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { SHAPES } from './googler';
import { chartItems } from '../../engine/powerSpec';

// Kept apart from the game so the game list loads without loading every game.
// Googler (teacher, 2026-11-26): a falling-block puzzle where full rows with a
// googly eye send the eye to a counter. Solo, or Live: Cooperative adds every
// student's eyes up, Competitive ranks the class by eyes collected.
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
    // Every shape designed on its own (teacher: "users can design the blocks
    // (all shapes individually)"): one square unit, used for every unit of that shape.
    ...SHAPES.map((s) => ({ id: `block-${s.id}`, label: `${s.name} block`, width: 128, height: 128, hint: `One square of the ${s.name.toLowerCase()} shape`, color: s.color })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Drops before questions', min: 2, max: 10, default: 4 },
  questionsPerBreak: { label: 'Questions each time', min: 1, max: 5, default: 1 },
  // The owner's power-up chart (2026-12-05): Double Star, Wheel, Tornado,
  // Shield and Prize Chest, the one Classic picture and name for each.
  items: chartItems(['double', 'spinner', 'tornado', 'shield', 'chest'], {
    double: 'Your next rows cleared earn double XP.',
    spinner: 'Spin a wheel of power-ups and get the one it lands on.',
    tornado: 'Mixes up every piece on the board.',
    shield: 'The next new row can\'t push up.',
    chest: 'Opens to show 3 power-ups. You choose one.',
  }),
  hasCpu: false,
};
