import { t } from '../../i18n';
import type { ThemePieceSpec } from '../types';
import { boardZones } from './template';

// The game board on a background template (teacher, 2026-12-04): the parts
// the board and its panels cover are solid black with a short white label,
// so students and teachers frame the board instead of drawing under it. The
// part every screen shows has a dashed line; outside it may be cut off.
// Drawn inside any SVG, in that SVG's units, around `box`.

type Box = { x: number; y: number; width: number; height: number };
type Zone = Box & { round: boolean };

// Where the "May be cut off" note fits: in the band just outside the dashed
// line, inside the picture, and never on the black board areas. Returns the
// text's left end and baseline (y down), or nothing when no spot is clear.
export function notePlace(covered: Zone[], safe: Box, box: Box, size: number, chars: number, avoid: Box[] = []): { x: number; y: number } | null {
  const w = chars * size * 0.55, h = size * 1.2, pad = size * 0.5;
  const spots = [
    { x: safe.x + pad, y: safe.y - pad - h }, { x: safe.x + safe.width - pad - w, y: safe.y - pad - h },
    { x: safe.x + pad, y: safe.y + safe.height + pad }, { x: safe.x + safe.width - pad - w, y: safe.y + safe.height + pad },
    { x: box.x + pad, y: box.y + pad }, { x: box.x + box.width - pad - w, y: box.y + pad },
    { x: box.x + pad, y: box.y + box.height - pad - h }, { x: box.x + box.width - pad - w, y: box.y + box.height - pad - h },
  ];
  const apart = (a: Box, b: Box) => a.x + a.width <= b.x || a.x >= b.x + b.width || a.y + a.height <= b.y || a.y >= b.y + b.height;
  const clear = (r: Box) => r.x >= box.x && r.y >= box.y && r.x + r.width <= box.x + box.width && r.y + r.height <= box.y + box.height
    && apart(r, safe) && [...covered, ...avoid].every((z) => apart(r, z));
  const spot = spots.find((p) => clear({ x: p.x, y: p.y, width: w, height: h }));
  return spot ? { x: spot.x, y: spot.y + size * 0.95 } : null;
}

// Black areas that touch make one shape (a lane drawn as a few boxes), so
// each group gets one label, on its biggest box: the group with the biggest
// box is the game board, any other is a panel the game covers. `joined`:
// the box touches another one (square corners, so no notch shows).
export function zoneWords(covered: Box[]): { key: 'builder.zone.board' | 'builder.zone.panel' | null; joined: boolean }[] {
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

export function ZonesSvg({ piece, box, note = true, noteMin = 8, labels = true, ink = '#6b6b6b', halo = false, line = Math.max(2, Math.min(box.width, box.height) * 0.006) }: {
  piece: ThemePieceSpec; box: Box; note?: boolean; noteMin?: number; labels?: boolean; ink?: string; line?: number;
  // A white edge round the line and words, so they read on any picture.
  halo?: boolean;
}) {
  const { covered, safe } = boardZones(piece, box);
  if (!covered.length && !safe) return null;
  const small = Math.min(box.width, box.height);
  const noteSize = Math.max(noteMin, small * 0.028);
  const crop = t('builder.zone.crop');
  const spot = safe && note ? notePlace(covered, safe, box, noteSize, crop.length) : null;
  const edge = halo ? { stroke: '#fff', strokeWidth: noteSize * 0.16, paintOrder: 'stroke' as const } : {};
  const dash = `${line * 4} ${line * 3}`;
  const words = zoneWords(covered);
  return (
    <g aria-hidden="true">
      {/* The dashed line first, so the black areas and their words sit over it and it never crosses a label (Quality Reviewer, 2026-12-04). */}
      {safe && halo && <rect x={safe.x} y={safe.y} width={safe.width} height={safe.height} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={line * 2.4} />}
      {safe && <rect x={safe.x} y={safe.y} width={safe.width} height={safe.height} fill="none" stroke={ink} strokeWidth={line} strokeDasharray={dash} />}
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
      {spot && <text x={spot.x} y={spot.y} fontSize={noteSize} fontWeight={700} fill={ink} {...edge}>{crop}</text>}
    </g>
  );
}

// The same, laid over a picture of the piece (the guide's example, the
// drawing studio, the upload card), in the piece's own shape. `slice`: over
// a picture shown cropped to fill a box (object-fit: cover).
export function ZonesOverlay({ piece, className = '', opacity = 1, note = true, labels = true, slice = false }: { piece: ThemePieceSpec; className?: string; opacity?: number; note?: boolean; labels?: boolean; slice?: boolean }) {
  if (!piece.covered?.length && !piece.safe) return null;
  return (
    <svg viewBox={`0 0 ${piece.width} ${piece.height}`} preserveAspectRatio={slice ? 'xMidYMid slice' : undefined} className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} style={{ opacity, fontFamily: "'Inclusive Sans', system-ui, sans-serif" }} aria-hidden="true">
      <ZonesSvg piece={piece} box={{ x: 0, y: 0, width: piece.width, height: piece.height }} note={note} labels={labels} ink="#1d1a33" halo line={Math.max(piece.width, piece.height) * 0.004} />
    </svg>
  );
}
