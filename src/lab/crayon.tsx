import type { ReactNode } from 'react';
import { CrayonPowerUp, type PowerId } from '../brand/CrayonKit';
import type { LabPower } from './types';

// Crayon power-ups in the Game Lab (owner, 2026-11-27: "the classic crayon
// style should be applied everywhere"; queue 76). A Lab power-up that does the
// same job as one in the shared crayon kit wears the kit's picture, so a
// Magnet, Shield or Extra Time looks the same in every game. Power-ups with no
// kit match (game-only tricks and the silly "whoops" ones) keep their own art.
// Matched by name, the way the kit's own list groups them (UNIVERSAL_POWERS).
// Tornado and swap are never mapped: they move other players (queue 111).
const BY_NAME: Record<string, PowerId> = {
  'Double Points': 'double-points', 'Double Coins': 'double-points', 'Double Prize': 'double-points',
  'Hot Hand': 'double-points', 'Rainbow Kick': 'double-points', 'Fireworks': 'double-points',
  'Coin Magnet': 'magnet', 'Word Magnet': 'magnet', 'Gold Magnet': 'magnet', 'Magnet Bin': 'magnet',
  'Bubble Shield': 'shield', 'Pirate Shield': 'shield', 'Sprinkle Shield': 'shield', 'Wall': 'shield',
  'Extra Time': 'extra-time', 'Overtime': 'extra-time',
  'Slow Time': 'slow-mo', 'Slow Motion': 'slow-mo', 'Slow Pitch': 'slow-mo',
  'Hint': 'hint', 'Peek': 'hint', 'Peek Scan': 'hint', 'Magic Peek': 'hint', 'Reveal a Letter': 'hint',
  'Vowel Finder': 'hint', 'Remove Two': 'hint', 'Flashlight': 'hint', 'First Letter': 'hint',
  'X-Ray Goggles': 'hint', 'Magnifying Glass': 'hint',
  'Extra Try': 'one-more', 'Extra Digs': 'one-more', 'Extra Hops': 'one-more', 'Extra Row': 'one-more',
  'Freeze Ray': 'freeze', 'Freeze Clock': 'freeze', 'Time Freeze': 'freeze',
  'Bomb Piece': 'lightning', 'Laser Sweep': 'lightning', 'Mega Laser': 'lightning',
  'Mystery Crate': 'mystery-box',
  'Golden Box': 'treasure-chest', 'Lucky Gem': 'treasure-chest', 'Lucky Ball': 'treasure-chest',
  'Second Chance': 'second-chance', 'Extra Heart': 'second-chance', 'Heart Snack': 'second-chance',
  'Safe Shovel': 'second-chance', 'Pencil Check': 'second-chance',
  'Double Roll': 'double-dice',
  'Gold Key': 'key',
};

export const labKitId = (p: LabPower): PowerId | undefined => (p.silly || p.takes ? undefined : BY_NAME[p.name]);

// The picture to draw for a Lab power-up: the kit's crayon art when it has a
// match, the game's own picture otherwise.
export function labArt(p: LabPower): ReactNode {
  const id = labKitId(p);
  return id ? <CrayonPowerUp id={id} size={100} /> : p.art;
}
