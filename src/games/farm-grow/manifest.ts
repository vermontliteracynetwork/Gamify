import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const farmGrowManifest: GameManifest = {
  id: 'farm-grow',
  name: 'Farm Grow',
  description: 'Answer right to plant, water and grow a crop.',
  modes: ['solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone (owner, 2026-12-04: "cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): only the board's own shape is black, the rest is plain space. This game is not listed yet: its area is the earlier laptop and iPad measurement; re-measure it as the union over every size (as the listed games are) before it is listed again.
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'The grass and sky around the field', color: '#bfe6a0', covered: [{ x: 0.04, y: 0.201, w: 0.74, h: 0.757 }] },
    { id: 'soil', label: 'Soil', width: 256, height: 256, hint: 'The color of a plot of dirt', color: '#b98a5e' },
    { id: 'sprout', label: 'Sprout', width: 256, height: 256, hint: 'A young plant, before it is ready' },
    { id: 'crop-corn', label: 'Corn', width: 256, height: 256, hint: 'Ripe corn, ready to pick' },
    { id: 'crop-pumpkin', label: 'Pumpkin', width: 256, height: 256, hint: 'A ripe pumpkin, ready to pick' },
    { id: 'crop-sunflower', label: 'Sunflower', width: 256, height: 256, hint: 'A sunflower in bloom' },
    { id: 'crop-tomato', label: 'Tomato', width: 256, height: 256, hint: 'Ripe tomatoes, ready to pick' },
    { id: 'barn', label: 'Barn', width: 400, height: 400, hint: 'The barn beside the field' },
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  items: {
    label: 'Power-ups', hint: 'Sometimes a right answer brings one. Give each one art and a power.', max: 6, width: 256, height: 256,
    abilities: [
      { id: 'jobs', label: 'Extra jobs', hint: 'Gives you more farm jobs to do today.', amount: { label: 'Jobs', min: 1, max: 6, step: 1, default: 2 } },
      { id: 'rain', label: 'Rain', hint: 'A rain cloud waters every planted plot at once.' },
      { id: 'bonus', label: 'Bonus points', hint: 'Adds points to your score right away.', amount: { label: 'Points', min: 1, max: 20, step: 1, default: 5 } },
    ],
    classic: [
      { id: 'classic-watering-can', name: 'Watering Can', ability: 'jobs', amount: 2, motion: 'bob', art: 'watering-can' },
      { id: 'classic-rain-cloud', name: 'Rain Cloud', ability: 'rain', motion: 'bob', art: 'rain-cloud' },
      { id: 'classic-prize-bag', name: 'Prize Chest', ability: 'bonus', amount: 5, motion: 'bob', art: 'prize-bag' },
    ],
  },
  rounds: { label: 'Days', min: 4, max: 10, default: 6 },
  questionsPerBreak: { label: 'Questions each morning', min: 1, max: 4, default: 2 },
  hasCpu: false,
  borrowedFrom: 'Dashboard Farm Grow (logic only; art drawn in code)',
};
