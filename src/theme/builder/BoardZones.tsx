import { t } from '../../i18n';
import type { ThemePieceSpec } from '../types';
import { boardZones } from './template';

// The game board on a background template (teacher, 2026-12-04): where the
// board sits is solid black with a short white label, so students and
// teachers frame the board instead of drawing under it. Only the board
// (owner, 2026-12-04: "cover only where the game is with a black area.
// otherwise, no checkers or anything so the space is actually usable"): no
// gray checks, no cut-off outline, no "May be cut off" notes; the rest of the
// picture is plain space to design on.
// Drawn inside any SVG, in that SVG's units, around `box`.

type Box = { x: number; y: number; width: number; height: number; card?: boolean };

// Black areas that touch make one shape (a lane drawn as a few boxes), so
// each group gets one label, on its biggest box: the group with the biggest
// box is the game board, any other is a panel the game covers. `joined`:
// the box touches another one (square corners, so no notch shows).
export function zoneWords(covered: Box[]): { key: 'builder.zone.board' | 'builder.zone.panel' | 'builder.zone.card' | null; joined: boolean }[] {
  const gap = Math.max(...covered.map((z) => Math.max(z.width, z.height)), 1) * 0.02;
  const touch = (a: Box, b: Box) => a.x <= b.x + b.width + gap && b.x <= a.x + a.width + gap && a.y <= b.y + b.height + gap && b.y <= a.y + a.height + gap;
  const group = covered.map((_, i) => i);
  const root = (i: number): number => (group[i] === i ? i : (group[i] = root(group[i])));
  covered.forEach((a, i) => covered.forEach((b, j) => { if (i < j && touch(a, b)) group[root(i)] = root(j); }));
  const area = (z: Box) => z.width * z.height;
  const biggest = covered.reduce((best, z, i) => (area(z) > area(covered[best]) ? i : best), 0);
  return covered.map((_, i) => {
    const mates = covered.map((_, j) => j).filter((j) => root(j) === root(i));
    const top = mates.reduce((best, j) => (area(covered[j]) > area(covered[best]) ? j : best), mates[0]);
    if (covered[i].card) return { key: 'builder.zone.card' as const, joined: false };
    return { key: top === i ? (root(i) === root(biggest) ? 'builder.zone.board' as const : 'builder.zone.panel' as const) : null, joined: mates.length > 1 };
  });
}

// A black area's label, as big as fits: one line, else two, else none.
export function zoneLabel(z: Box, words: string, max: number) {
  const one = Math.min(z.height * 0.22, (z.width * 0.86) / (words.length * 0.55));
  const half = words.split(' '), cut = Math.ceil(half.length / 2);
  const lines = [half.slice(0, cut).join(' '), half.slice(cut).join(' ')];
  const two = Math.min(z.height * 0.16, (z.width * 0.86) / (Math.max(...lines.map((l) => l.length)) * 0.55));
  return one >= two ? { size: Math.min(one, max), lines: [words] } : { size: Math.min(two, max), lines };
}

export function ZonesSvg({ piece, box, labels = true }: { piece: ThemePieceSpec; box: Box; labels?: boolean }) {
  const { covered } = boardZones(piece, box);
  if (!covered.length) return null;
  const small = Math.min(box.width, box.height);
  const words = zoneWords(covered);
  return (
    <g aria-hidden="true">
      {covered.map((z, i) => z.round
        ? <ellipse key={i} cx={z.x + z.width / 2} cy={z.y + z.height / 2} rx={z.width / 2} ry={z.height / 2} fill="#000" />
        : <rect key={i} x={z.x} y={z.y} width={z.width} height={z.height} rx={words[i].joined ? 0 : Math.min(z.width, z.height) * 0.04} fill="#000" />)}
      {labels && covered.map((z, i) => {
        if (!words[i].key) return null;
        const { size, lines } = zoneLabel(z, t(words[i].key!), small * 0.075);
        const cx = z.x + z.width / 2, cy = z.y + z.height / 2;
        return size >= small * 0.018 && (
          <text key={i} textAnchor="middle" fontSize={size} fontWeight={700} fill="#fff">
            {lines.map((l, k) => <tspan key={k} x={cx} y={cy + size * 0.35 + (k - (lines.length - 1) / 2) * size * 1.15}>{l}</tspan>)}
          </text>
        );
      })}
    </g>
  );
}

// The same, laid over a picture of the piece (the guide's example, the
// drawing studio, the upload card), in the piece's own shape. `slice`: over
// a picture shown cropped to fill a box (object-fit: cover).
export function ZonesOverlay({ piece, className = '', opacity = 1, labels = true, slice = false }: { piece: ThemePieceSpec; className?: string; opacity?: number; labels?: boolean; slice?: boolean }) {
  if (!piece.covered?.length) return null;
  return (
    <svg viewBox={`0 0 ${piece.width} ${piece.height}`} preserveAspectRatio={slice ? 'xMidYMid slice' : undefined} className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} style={{ opacity, fontFamily: "'Inclusive Sans', system-ui, sans-serif" }} aria-hidden="true">
      <ZonesSvg piece={piece} box={{ x: 0, y: 0, width: piece.width, height: piece.height }} labels={labels} />
    </svg>
  );
}
