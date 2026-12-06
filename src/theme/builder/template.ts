import { t } from '../../i18n';
import type { ItemSlotsSpec, PieceZone, ThemePieceSpec } from '../types';
import { allowedItem } from '../../engine/powerUps';

// The printable theme template (one page per designable piece) and where
// everything sits on it, in px on a 1700 x 2200 page (US Letter at 200 dpi).
// The same numbers draw the printed page and read a photo of it back, so
// students draw on paper and the Theme Builder cuts each piece out.
// Rebuilt from the Dashboard's Plinko template idea, not copied.

export const PAGE = { width: 1700, height: 2200 };

// Wide scenes (a background, the question background) print on a sideways
// page (owner, 2026-12-04: "fix this sizing and formatting"): on an upright
// page a 16:9 drawing used a third of the sheet with empty space above and
// below; sideways it fills the page and is nearly twice the size. 4:3
// backgrounds print sideways too (owner, 2026-12-05: "yes").
type Sized = { id?: string; width: number; height: number };
export const sideways = (p: Sized) => p.id !== 'dice' && p.width >= 1000 && p.width / p.height >= 1.3;
export const pageSize = (land = false) => (land ? { width: PAGE.height, height: PAGE.width } : PAGE);

// Four solid corner squares; the top left one has a white center, so a photo
// taken sideways or upside down still reads the right way up.
export const MARKER = { size: 90, inset: 70 };
export const markerCenters = (land = false): [number, number][] => {
  const pg = pageSize(land);
  const a = MARKER.inset + MARKER.size / 2, bx = pg.width - a, by = pg.height - a;
  return [[a, a], [bx, a], [bx, by], [a, by]]; // top left, top right, bottom right, bottom left
};

// The page number as five squares across the top (filled = 1), so pages can
// be photographed in any order.
export const CODE = { size: 36, gap: 14, bits: 5, y: 92 };
export const codeX = (bit: number, land = false) => pageSize(land).width / 2 - (CODE.bits * CODE.size + (CODE.bits - 1) * CODE.gap) / 2 + bit * (CODE.size + CODE.gap);
export const codeBits = (page: number) => Array.from({ length: CODE.bits }, (_, b) => (page >> (CODE.bits - 1 - b)) & 1);

// The drawing area under the page's heading, and the outline inside it at
// the piece's own shape.
// On a sideways page the drawing sits right under the heading and runs edge
// to edge between the corner squares.
const AREA = { x: 150, y: 420, width: 1400, height: 1580 };
const AREA_LAND = { x: 160, y: 300, width: 1880, height: 1190 }; // taller, so a sideways 4:3 drawing is really bigger (Quality Reviewer, 2026-12-05)
export const OUTLINE_STROKE = 10;

export function outlineBox(piece: Sized, land = sideways(piece)) {
  const A = land ? AREA_LAND : AREA;
  const ratio = piece.width / piece.height;
  let width = A.width, height = width / ratio;
  if (height > A.height) { height = A.height; width = height * ratio; }
  return { x: A.x + (A.width - width) / 2, y: land ? A.y : A.y + (A.height - height) / 2, width, height };
}

// The part of the page a photo reader cuts out for a piece: just inside the
// outline, trimmed evenly to the piece's own proportions, so the art comes
// out at exactly the piece's size (teacher, 2026-11-01).
export function cutBox(piece: Sized, land = sideways(piece)) {
  const box = outlineBox(piece, land);
  const inset = OUTLINE_STROKE * 1.5 + 8;
  const ratio = piece.width / piece.height;
  let width = box.width - inset * 2, height = box.height - inset * 2;
  if (width / height > ratio) width = height * ratio; else height = width / ratio;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
}

// Where the game board sits on a background (teacher, 2026-12-04: so nobody's
// drawing is "covered entirely and cannot be seen"), in px inside a box of
// this size. Only the board (owner, 2026-12-04: "cover only where the game is
// with a black area. otherwise, no checkers or anything so the space is
// actually usable"): no cut-off checks or outline.
export function boardZones(piece: Pick<ThemePieceSpec, 'covered'>, box: { x: number; y: number; width: number; height: number }) {
  const at = (z: PieceZone) => ({ x: box.x + z.x * box.width, y: box.y + z.y * box.height, width: z.w * box.width, height: z.h * box.height, round: !!z.round, card: !!z.card });
  return { covered: (piece.covered ?? []).map(at) };
}

// The old cut-off checks' square size (sheets printed before 2026-12-04 had
// them; the scan cleanup still takes them out). Nothing prints them now.
export const checkCell = (box: { width: number; height: number }) => Math.min(box.width, box.height) / 28;

// Pieces that fill their whole shape: never see-through (a cover with a
// see-through background gets white behind it; teacher, 2026-10-31).
const SOLID = /^(background|board|road|soil|lane|square|space|space-2|space-3|space-4|start|finish|card-back|card-front|question-tile|answer-tile|counter|question-background)$/;
export const isSolid = (piece: Pick<ThemePieceSpec, 'id'>) => SOLID.test(piece.id);

// Round pieces (discs, team icons, sign-in pictures, the star, Bowling's
// balls) are drawn in a circle.
// Power-ups are circles the size of the game's player icons (owner,
// 2026-12-05, queue 305).
export const isRound = (piece: Pick<ThemePieceSpec, 'id'>) => /^piece-|^team-|^pic-|^player$|^ball-|^ball$|^bubble-|^bumper$|^bobber$|^sun$|^star$|^power-\d/.test(piece.id);

// A power-up's template page (queue 305: its note says a see-through
// background works in the game).
export const isPower = (piece: Pick<ThemePieceSpec, 'id'>) => /^power-\d/.test(piece.id);

// The player-icon circle's size in a game (team icons, sign-in pictures, the
// player, then discs), for the power-up circles; none: the power-up's own.
export function iconCircle(pieces: ThemePieceSpec[] | undefined): number | undefined {
  for (const re of [/^team-/, /^pic-/, /^player$/, /^piece-/]) {
    const p = pieces?.find((x) => re.test(x.id) && !x.colorOnly);
    if (p) return Math.min(p.width, p.height);
  }
  return undefined;
}

// The template pages for power-ups (teacher, 2026-11-01: "power ups need to
// be included in all download files for all games, printable and sized"):
// one page for every default power-up, at the power-up's own size,
// after the game's pieces.
// Each default power-up gets its own page with its name and what it does
// (teacher, 2026-11-13), and only those (owner, 2026-12-05: "REMOVE CUSTOM
// POWER UP FROM ALL GAMES"; every default power-up is a piece).
export function itemPages(spec: ItemSlotsSpec | undefined, pieces?: ThemePieceSpec[]): ThemePieceSpec[] {
  if (!spec) return [];
  const d = iconCircle(pieces) ?? Math.min(spec.width, spec.height);
  const does = (ability: string) => spec.abilities.find((a) => a.id === ability)?.hint ?? '';
  return spec.classic.filter(allowedItem).map((it, k) => ({ id: `power-${k + 1}`, label: t('builder.items.namedLabel', { n: k + 1, name: it.name }), width: d, height: d, hint: t('builder.items.namedHint', { does: does(it.ability) }) }));
}

// Every page a game's template has: its pieces, then its power-ups.
// Color pieces have no page: they are a color, never drawn (owner, 2026-12-05).
export const templatePieces = (game: { themePieces: ThemePieceSpec[]; items?: ItemSlotsSpec }) => [...game.themePieces.filter((p) => !p.colorOnly), ...itemPages(game.items, game.themePieces)];
