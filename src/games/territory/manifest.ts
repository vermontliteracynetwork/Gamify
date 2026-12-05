import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Territory (teacher, 2026-11-24): a live invasion game. Pieces are named by
// their job so a theme can turn the cats and mice into anything (ships and
// aliens next): the background, defenders and invaders.
export const territoryManifest: GameManifest = {
  id: 'territory',
  name: 'Territory',
  description: 'Every right answer sends a chaser after a runner.',
  tagline: 'Runners sneak in through the entrance. Every right answer sends a chaser to catch one.',
  modes: ['live'],
  questionKinds: ['mc'],
  themePieces: [
    // Measured 2026-12-04: a theme's background shows whole at 16:10 on every screen (letterboxed, never cropped) and no board sits on it, so no black or checked areas.
    // "Don't say room, say background" and the entrance is created on the
    // background itself, physically or digitally (owner, 2026-12-05): no
    // separate Entrance piece. After the upload the teacher draws the entrance
    // line in the paintbrush editor's Setting tool; invaders come in there.
    // The top third is the scene; the bottom two thirds is where the pieces play.
    {
      id: 'background', label: 'Background', width: 1280, height: 800,
      hint: 'The whole scene (a living room, space). Create the entrance (a mouse hole, a door) on the background itself, physically or digitally. The pieces play on the bottom two thirds',
      setting: { id: 'entrance', kind: 'line', label: 'Entrance', hint: 'Draw a line across the entrance, closing the gap, where the invaders come in', required: true },
    },
    ...[1, 2, 3].map((n) => ({ id: `defender-${n}`, label: `Defender ${n}`, width: 256, height: 256, hint: 'One defender, feet at the bottom edge (a cat, a spaceship)' })),
    ...[1, 2, 3].map((n) => ({ id: `invader-${n}`, label: `Invader ${n}`, width: 256, height: 256, hint: 'One invader facing left, feet at the bottom edge (a mouse, an alien)' })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  hasCpu: false,
};
