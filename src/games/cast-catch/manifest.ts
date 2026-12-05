import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { chartItems } from '../../engine/powerSpec';

// Kept apart from the game so the game list loads without loading every game.
export const castCatchManifest: GameManifest = {
  id: 'cast-catch',
  name: 'Cast and Catch',
  description: 'Answer while the line is out, then reel in a catch.',
  modes: ['live', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // No board sits on this background (owner, 2026-12-04): no black area, and no checks or cut-off marks, so the whole page is usable.
    { id: 'background', label: 'Water', width: 1280, height: 800, hint: 'The lake or sea you fish in' },
    { id: 'bobber', label: 'Bobber', width: 128, height: 128, hint: 'The float on the end of the line', color: '#e5635f' },
    { id: 'dock', label: 'Boat', width: 480, height: 150, hint: 'The boat you fish from, facing right; only its front half shows', color: '#a0683a' },
    // The game draws the rod in a 90 x 100 box (measured 2026-12-04), so 270 x 300 (was 300 x 300).
    { id: 'rod', label: 'Fishing rod', width: 270, height: 300, hint: 'The rod, drawn from the handle (bottom left) to the tip (top right)', color: '#5b3a1e' },
    { id: 'sun', label: 'Sun', width: 160, height: 160, hint: 'The sun in the sky', color: '#fdfd94' },
    { id: 'cloud', label: 'Cloud', width: 320, height: 160, hint: 'A cloud that drifts across the sky', color: '#ffffff' },
    ...['Common', 'Uncommon', 'Rare', 'Legendary'].map((r) => ({ id: `fish-${r.toLowerCase()}`, label: `${r} fish`, width: 256, height: 160, hint: `Every ${r.toLowerCase()} fish you reel in, facing left` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  rounds: { label: 'Minutes', min: 1, max: 10, default: 3 },
  // Silly catches with power-ups (teacher, 2026-10-26): a boot, a rainbow fish...
  // The owner's power-up chart (2026-12-05): Double Star, the Wheel and the
  // 60-second Shield, plus the game's own catches (not Classic power-ups):
  // Rainbow Fish, Old Boot and Message in a Bottle. No time power-ups.
  items: chartItems(['double', 'spinner', 'shield'], {
    double: 'The next fish you reel in counts double.',
    spinner: 'Spin a wheel of catches and get the one it lands on.',
    shield: 'For 60 seconds nothing can take your XP.',
  }, {
    abilities: [
      { id: 'points', label: 'Gives XP', hint: 'A great catch: adds XP.' },
      { id: 'lose', label: 'Takes away XP', hint: 'A silly catch, like an old boot: takes some XP away.' },
      { id: 'mystery', label: 'Surprise catch', hint: 'A surprise catch: it could take away 50 XP or give up to 500.' },
    ],
    classic: [
      { id: 'classic-rainbow-fish', name: 'Rainbow Fish', ability: 'points', amount: 500, motion: 'sparkle', art: 'rainbow-fish' },
      { id: 'classic-boot', name: 'Old Boot', ability: 'lose', amount: 50, motion: 'bob', art: 'boot' },
      { id: 'classic-bottle', name: 'Message in a Bottle', ability: 'mystery', motion: 'bob', art: 'bottle' },
    ],
  }),
  hasCpu: false,
  borrowedFrom: 'Dashboard src/routes/student/FishingDock.tsx (Doc Fishing)',
};
