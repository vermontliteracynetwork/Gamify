import type { GameTheme, PieceSetting, PieceSettingSpec, ThemePieceSpec } from './types';

// Required settings on theme pieces (owner, 2026-12-05): "a requirement will
// be that they need to go into like the paintbrush editor ... there will be a
// button in the toolbar that says something along the lines of like setting
// ... draw like closing the gap, whatever the entrance is ... the system will
// read that as the entrance." A piece declares a setting (ThemePieceSpec.
// setting); once its picture is uploaded the teacher marks it in the
// paintbrush editor's Setting tool, and the theme keeps it beside the picture
// (PieceArt.setting) in fractions of the picture, so it fits any screen.
// Shared by every game: Territory's entrance is the first.

const MAX_POINTS = 64;
const round = (n: number) => Math.round(n * 10000) / 10000;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// A saved setting made safe: points inside the picture, at most MAX_POINTS,
// at least two apart. Anything broken (an old or hand-edited theme) is dropped.
export function normalizeSetting(raw: unknown, id?: string): PieceSetting | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as { id?: unknown; kind?: unknown; points?: unknown };
  if (r.kind !== 'line' || !Array.isArray(r.points)) return undefined;
  const pts = r.points
    .filter((p): p is [number, number] => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map(([x, y]) => [round(clamp01(x)), round(clamp01(y))] as [number, number]);
  const kept = thin(pts);
  if (kept.length < 2 || length(kept) < 0.01) return undefined;
  const key = typeof r.id === 'string' && r.id ? r.id : id;
  if (!key) return undefined;
  return { id: key, kind: 'line', points: kept };
}

// A stroke drawn on a W x H canvas, as a setting.
export function settingFromStroke(spec: PieceSettingSpec, points: [number, number][], w: number, h: number): PieceSetting | undefined {
  return normalizeSetting({ id: spec.id, kind: 'line', points: points.map(([x, y]) => [x / w, y / h]) });
}

// Every other point when a stroke is long, so a saved theme stays small.
function thin(pts: [number, number][]): [number, number][] {
  let out = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
  while (out.length > MAX_POINTS) out = out.filter((_, i) => i % 2 === 0 || i === out.length - 1);
  return out;
}
function length(pts: [number, number][]) {
  let n = 0;
  for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return n;
}

// The point halfway along the line (on the stroke itself), in fractions.
// Territory's invaders come in here.
export function settingMidpoint(s: PieceSetting): [number, number] {
  const pts = s.points;
  const half = length(pts) / 2;
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (run + seg >= half && seg > 0) {
      const k = (half - run) / seg;
      return [round(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k), round(pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k)];
    }
    run += seg;
  }
  return pts[0];
}

// The piece's marked setting, if it has a picture and a good setting.
export function pieceSetting(theme: GameTheme | undefined, pieceId: string, settingId?: string): PieceSetting | undefined {
  const art = theme?.pieces[pieceId];
  if (!art?.image) return undefined;
  const s = normalizeSetting(art.setting);
  return s && (!settingId || s.id === settingId) ? s : undefined;
}

// A required setting is missing once the piece's picture is in and the
// setting is not marked yet (before an upload the game's Classic look is used).
export const needsSetting = (piece: ThemePieceSpec, theme: GameTheme) =>
  !!piece.setting?.required && !!theme.pieces[piece.id]?.image && !pieceSetting(theme, piece.id, piece.setting.id);

// Every piece still waiting for its required setting.
export const missingSettings = (pieces: ThemePieceSpec[], theme: GameTheme) => pieces.filter((p) => needsSetting(p, theme));
