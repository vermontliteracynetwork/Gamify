import type { GameManifest } from '../types';

// Kept apart from the game so the game list loads without loading every game.
export const starQuizManifest: GameManifest = {
  id: 'star-quiz',
  name: 'Question Tracker',
  description: 'Every right answer adds a star until the whole sky is full. With the class: fill one sky together, or race to get the most stars in your color.',
  tagline: 'Every right answer adds a star until the sky is full.',
  modes: ['live', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // covered/safe measured in the real game (2026-12-04, every this-device way at 1440x900, 1190x540, 820x1180, 1180x820)
    { id: 'background', label: 'Background', width: 1600, height: 1000, hint: 'The scene that fills up (a night sky, the ocean, the savanna)', covered: [{ x: 0.16, y: 0.19, w: 0.68, h: 0.62 }], safe: { x: 0.29, y: 0.14, w: 0.42, h: 0.72 } },
    ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `item-${n}`, label: `Item ${n}`, width: 256, height: 256, hint: 'Something that appears for each right answer (a star, a fish, a giraffe)', ...(n === 1 ? { color: '#ffd166' } : {}) })),
    { id: 'cover', label: 'Cover', width: 600, height: 600, hint: 'The picture on the game card' },
  ],
  rounds: { label: 'Questions', min: 5, max: 30, default: 10 },
  hasCpu: false,
};
