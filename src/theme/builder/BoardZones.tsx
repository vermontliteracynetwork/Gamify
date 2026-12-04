import { useId } from 'react';
import { t } from '../../i18n';
import type { ThemePieceSpec } from '../types';
import { boardZones, checkCell } from './template';

// The game board on a background template (teacher, 2026-12-04): the parts
// the board and its panels cover are solid black with a short white label,
// so students and teachers frame the board instead of drawing under it. The
// parts some screens cut off are light gray checks with a solid black
// outline (owner, 2026-12-04: "include gray checkered area on all areas that
// will be cut off with solid black outline"), light enough to draw on.
// Drawn inside any SVG, in that SVG's units, around `box`.

type Box = { x: number; y: number; width: number; height: number };

// Where the "May be cut off" note fits: inside a cut-off band (the top or
// bottom, or up a side band, turned), never on the part every screen shows
// or the black board areas. Returns the tag's box on the page (already
// turned) and whether it is turned, or nothing when no spot is clear.
export function notePlace(covered: Box[], safe: Box, box: Box, size: number, chars: number, avoid: Box[] = []): (Box & { turned: boolean }) | null {
  const w = chars * size * 0.55 + size * 1.1, h = size * 1.6, pad = size * 0.35;
  const apart = (a: Box, b: Box) => a.x + a.width <= b.x || a.x >= b.x + b.width || a.y + a.height <= b.y || a.y >= b.y + b.height;
  const clear = (r: Box) => r.x >= box.x && r.y >= box.y && r.x + r.width <= box.x + box.width && r.y + r.height <= box.y + box.height
    && apart(r, safe) && [...covered, ...avoid].every((z) => apart(r, z));
  const top = safe.y - box.y, bottom = box.y + box.height - safe.y - safe.height;
  const left = safe.x - box.x, right = box.x + box.width - safe.x - safe.width;
  const along = [0.5, 0.3, 0.7, 0.14, 0.86];
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(lo, v), hi);
  const spots: (Box & { turned: boolean })[] = [];
  const flat = (y: number) => along.forEach((f) => spots.push({ x: clamp(box.x + box.width * f - w / 2, box.x + pad, box.x + box.width - pad - w), y, width: w, height: h, turned: false }));
  const turned = (x: number) => along.forEach((f) => spots.push({ x, y: clamp(box.y + box.height * f - w / 2, box.y + pad, box.y + box.height - pad - w), width: h, height: w, turned: true }));
  [
    { room: bottom, add: () => flat(safe.y + safe.height + (bottom - h) / 2) },
    { room: top, add: () => flat(box.y + (top - h) / 2) },
    { room: left, add: () => turned(box.x + (left - h) / 2) },
    { room: right, add: () => turned(safe.x + safe.width + (right - h) / 2) },
  ].filter((b) => b.room >= h + pad * 2).sort((a, b) => b.room - a.room).forEach((b) => b.add());
  return spots.find(clear) ?? null;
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

export function ZonesSvg({ piece, box, note = true, noteMin = 8, labels = true, check = '#d4d4d4', checkOpacity = 1, edge = true, halo = false, line = Math.max(2, Math.min(box.width, box.height) * 0.006) }: {
  piece: ThemePieceSpec; box: Box; note?: boolean; noteMin?: number; labels?: boolean; line?: number;
  // The checks' gray, and how much they cover what is under them (printed
  // on paper they are solid; over a picture the drawing shows through).
  check?: string; checkOpacity?: number;
  // Outline the picture's own edge too (a printed page already has one).
  edge?: boolean;
  // A white edge round the outline, so it reads on any picture.
  halo?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { covered, safe } = boardZones(piece, box);
  if (!covered.length && !safe) return null;
  const small = Math.min(box.width, box.height);
  const noteSize = Math.max(noteMin, small * 0.03);
  const crop = t('builder.zone.crop');
  const spot = safe && note ? notePlace(covered, safe, box, noteSize, crop.length) : null;
  const words = zoneWords(covered);
  const cell = checkCell(box);
  return (
    <g aria-hidden="true">
      {/* The cut-off area: the whole picture minus the part every screen shows. */}
      {safe && (
        <>
          <defs>
            <pattern id={`checks-${id}`} patternUnits="userSpaceOnUse" x={box.x} y={box.y} width={cell * 2} height={cell * 2}>
              <path d={`M0 0h${cell}v${cell}h${-cell}Z M${cell} ${cell}h${cell}v${cell}h${-cell}Z`} fill={check} fillOpacity={checkOpacity} />
            </pattern>
          </defs>
          <path d={`M${box.x} ${box.y}h${box.width}v${box.height}h${-box.width}Z M${safe.x} ${safe.y}v${safe.height}h${safe.width}v${-safe.height}Z`} fillRule="evenodd" fill={`url(#checks-${id})`} />
          {halo && <rect x={safe.x} y={safe.y} width={safe.width} height={safe.height} fill="none" stroke="#fff" strokeOpacity={0.9} strokeWidth={line * 2.6} />}
          <rect x={safe.x} y={safe.y} width={safe.width} height={safe.height} fill="none" stroke="#000" strokeWidth={line} />
          {edge && <rect x={box.x + line / 2} y={box.y + line / 2} width={box.width - line} height={box.height - line} fill="none" stroke="#000" strokeWidth={line} />}
        </>
      )}
      {/* The black areas sit over the checks and their outline. */}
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
      {/* "May be cut off" on a white tag inside the checks, never on the black. */}
      {spot && (
        <g transform={`translate(${spot.x + spot.width / 2} ${spot.y + spot.height / 2})${spot.turned ? ' rotate(-90)' : ''}`}>
          <rect x={-(spot.turned ? spot.height : spot.width) / 2} y={-(spot.turned ? spot.width : spot.height) / 2} width={spot.turned ? spot.height : spot.width} height={spot.turned ? spot.width : spot.height}
            rx={(spot.turned ? spot.width : spot.height) / 2} fill="#fff" stroke="#000" strokeWidth={Math.max(1, line * 0.6)} />
          <text x={0} y={noteSize * 0.36} textAnchor="middle" fontSize={noteSize} fontWeight={700} fill="#000">{crop}</text>
        </g>
      )}
    </g>
  );
}

// The same, laid over a picture of the piece (the guide's example, the
// drawing studio, the upload card), in the piece's own shape. `slice`: over
// a picture shown cropped to fill a box (object-fit: cover). The checks let
// the picture show through, so a drawing is never hidden.
export function ZonesOverlay({ piece, className = '', opacity = 1, note = true, labels = true, slice = false }: { piece: ThemePieceSpec; className?: string; opacity?: number; note?: boolean; labels?: boolean; slice?: boolean }) {
  if (!piece.covered?.length && !piece.safe) return null;
  return (
    <svg viewBox={`0 0 ${piece.width} ${piece.height}`} preserveAspectRatio={slice ? 'xMidYMid slice' : undefined} className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} style={{ opacity, fontFamily: "'Inclusive Sans', system-ui, sans-serif" }} aria-hidden="true">
      <ZonesSvg piece={piece} box={{ x: 0, y: 0, width: piece.width, height: piece.height }} note={note} labels={labels} check="#5f5f5f" checkOpacity={0.4} halo line={Math.max(piece.width, piece.height) * 0.004} />
    </svg>
  );
}
