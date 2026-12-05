import type { GameTheme } from '../../theme/types';
import { pieceImage } from '../../theme/library';
import { pieceSetting, settingMidpoint } from '../../theme/pieceSetting';

// A theme may upload one, two or three defenders and invaders (each a square
// 1:1 piece). Only the uploaded ones are used (teacher, 2026-11-24: "if only
// one of each is uploaded, just have those only"); with none uploaded the
// three Classic drawings are used.
export function pieceFor(theme: GameTheme | undefined, side: 'defender' | 'invader', look: number): { img?: string; look: number } {
  const have = [1, 2, 3].map((n) => pieceImage(theme, `${side}-${n}`)).filter((u): u is string => !!u);
  if (!have.length) return { look: look % 3 };
  return { img: have[look % have.length], look: look % have.length };
}

// Where invaders come in (owner, 2026-12-05): the middle of the entrance line
// the teacher drew on the theme's background (in fractions of the picture).
// Old themes saved with an Entrance picture (before the entrance moved onto
// the background) still show that picture as a door until a line is drawn.
// Classic has its own mouse door (art.tsx), so it needs neither.
export function entranceFor(theme: GameTheme | undefined): { background?: string; entrance?: [number, number]; door?: string } {
  const background = pieceImage(theme, 'background');
  if (!background) return {};
  const line = pieceSetting(theme, 'background', 'entrance');
  return { background, entrance: line ? settingMidpoint(line) : undefined, door: line ? undefined : pieceImage(theme, 'entrance') };
}
