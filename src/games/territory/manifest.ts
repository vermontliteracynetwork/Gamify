import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Territory (teacher, 2026-11-24): a live invasion game. Pieces are named by
// their job so a theme can turn the cats and mice into anything (ships and
// aliens next): defenders, invaders, the entrance they come out of, the poof.
export const territoryManifest: GameManifest = {
  id: 'territory',
  name: 'Territory',
  description: 'Every right answer sends a chaser after a runner.',
  tagline: 'Runners sneak into the room. Every right answer sends a chaser to catch one.',
  modes: ['live'],
  questionKinds: ['mc'],
  themePieces: [
    // Measured 2026-12-04: a theme's room picture shows whole at 16:10 on every screen (letterboxed, never cropped) and no board sits on it, so no black or checked areas.
    { id: 'background', label: 'Room', width: 1280, height: 800, hint: 'The whole scene (a living room, space). Keep the bottom 40% clear: it is the floor the pieces stand on' },
    { id: 'entrance', label: 'Entrance', width: 200, height: 180, hint: 'Where invaders come in (a mouse hole, a portal). Sits on the floor line, right of center' },
    ...[1, 2, 3].map((n) => ({ id: `defender-${n}`, label: `Defender ${n}`, width: 256, height: 256, hint: 'One defender, feet at the bottom edge (a cat, a spaceship)' })),
    ...[1, 2, 3].map((n) => ({ id: `invader-${n}`, label: `Invader ${n}`, width: 256, height: 256, hint: 'One invader facing left, feet at the bottom edge (a mouse, an alien)' })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  hasCpu: false,
};
