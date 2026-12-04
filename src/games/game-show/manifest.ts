import type { GameManifest } from '../types';

// Kept apart from the game so the game list loads without loading every game.
export const gameShowManifest: GameManifest = {
  id: 'game-show',
  name: 'Game Show',
  description: 'Teams take turns on the big screen. Answer right to pick a card (some hold power-ups) or a square.',
  tagline: 'Answer to pick a surprise card. Most points wins.',
  modes: ['share', 'versus'],
  questionKinds: ['mc'],
  themePieces: [
    // covered/safe measured in the real game (2026-12-04, every this-device way at 1440x900, 1190x540, 820x1180, 1180x820)
    { id: 'background', label: 'Background', width: 1920, height: 1080, hint: 'Behind the whole board', covered: [{ x: 0.02, y: 0.22, w: 0.69, h: 0.78 }, { x: 0.69, y: 0.43, w: 0.31, h: 0.28 }, { x: 0.23, y: 0.11, w: 0.36, h: 0.14 }, { x: 0.89, y: 0.11, w: 0.11, h: 0.35 }], safe: { x: 0.3, y: 0.13, w: 0.4, h: 0.74 } },
    { id: 'card-back', label: 'Card back', width: 300, height: 220, hint: 'The front of each surprise card before it flips', color: '#fdfd94' },
    { id: 'square', label: 'Grid square', width: 300, height: 180, hint: 'One square of the category grid', color: '#fdfd94' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} icon`, width: 256, height: 256, hint: `The round badge for team ${i + 1}` })),
    { id: 'cover', label: 'Cover', width: 600, height: 600, hint: 'The picture on the game card' },
  ],
  items: {
    label: 'Power-ups', hint: 'Cards that do something special when a team turns them over. Give each one art and a power.', max: 6, width: 256, height: 256,
    abilities: [
      { id: 'double', label: 'Doubles your points', hint: "The team's score doubles" },
      { id: 'bonus', label: 'Bonus points', hint: 'A big prize: adds points to your score right away.', amount: { label: 'Points', min: 10, max: 200, step: 10, default: 100 } },
    ],
    classic: [
      { id: 'classic-double', name: 'Double Star', ability: 'double', motion: 'sparkle', art: 'double-star' },
      { id: 'classic-bonus', name: 'Prize Chest', ability: 'bonus', amount: 100, motion: 'bob', art: 'prize-bag' },
    ],
  },
  hasCpu: true,
  borrowedFrom: 'Dashboard team games (Plinko turns) and Baamboozle-style rules, rebuilt',
};
