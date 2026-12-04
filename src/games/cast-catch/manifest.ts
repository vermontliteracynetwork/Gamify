import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';

// Kept apart from the game so the game list loads without loading every game.
export const castCatchManifest: GameManifest = {
  id: 'cast-catch',
  name: 'Cast and Catch',
  description: 'Answer while the line is out, then reel in a catch.',
  modes: ['live', 'solo'],
  questionKinds: ['mc'],
  themePieces: [
    // Board zone and cut-off box measured in the real game (2026-12-04, every this-device way at 1440x900, 1366x768, 1190x540, 1920x1080, 820x1180 and 1180x820): covered is only the board's own shape where it sits on every screen (owner: no panels, scoreboards or trackers), safe is the part every screen shows.
    { id: 'background', label: 'Water', width: 1280, height: 800, hint: 'The lake or sea you fish in', safe: { x: 0.283, y: 0.137, w: 0.434, h: 0.726 } },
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
  items: {
    label: 'Catches and power-ups', hint: 'Things you can reel in besides the fish. Give each one art and a power.', max: 8, width: 256, height: 256,
    abilities: [
      { id: 'points', label: 'Gives points', hint: 'A great catch: adds points to the score.', amount: { label: 'Points', min: 10, max: 1000, step: 10, default: 100 } },
      { id: 'lose', label: 'Takes away points', hint: 'A silly catch, like an old boot: takes points off the score.', amount: { label: 'Points', min: 10, max: 500, step: 10, default: 100 } },
      { id: 'time', label: 'Adds time', hint: 'Puts more seconds on the fishing clock.', amount: { label: 'Seconds', min: 5, max: 60, step: 5, default: 15 } },
      { id: 'double', label: 'Doubles the next catch', hint: 'The next fish you reel in is worth twice its points.' },
      { id: 'mystery', label: 'Mystery', hint: 'A surprise catch: it could take away 50 points or give up to 500.' },
    ],
    classic: [
      { id: 'classic-rainbow-fish', name: 'Rainbow Fish', ability: 'points', amount: 500, motion: 'sparkle', art: 'rainbow-fish' },
      { id: 'classic-boot', name: 'Old Boot', ability: 'lose', amount: 50, motion: 'bob', art: 'boot' },
      { id: 'classic-watch', name: 'Pocket Watch', ability: 'time', amount: 15, motion: 'wiggle', art: 'watch' },
      { id: 'classic-golden-hook', name: 'Golden Hook', ability: 'double', motion: 'sparkle', art: 'golden-hook' },
      { id: 'classic-bottle', name: 'Message in a Bottle', ability: 'mystery', motion: 'bob', art: 'bottle' },
    ],
  },
  hasCpu: false,
  borrowedFrom: 'Dashboard src/routes/student/FishingDock.tsx (Doc Fishing)',
};
