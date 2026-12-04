import type { ThemePieceSpec } from '../types';
import { t } from '../../i18n';
import { boardZones, checkCell, isRound } from './template';
import { notePlace, zoneLabel, zoneWords } from './BoardZones';
import { hasShape, shapePdf } from './shapes';

// The digital template as one PDF (teacher, 2026-10-31): a page per piece at
// the piece's exact size, so a design app opens it as one project with every
// page the right size. Design apps read a PDF at 96 dpi, so a piece W px wide is a
// page W x 0.75 points wide. Each page holds a faint dashed guide of the
// piece's shape and its name in a corner; nothing else, never Classic art.
// Written by hand like the quote PDF, no library.

const PT = 0.75;
const clean = (s: string) => s.replace(/[^\x20-\x7e]/g, '').replace(/[\\()]/g, (c) => `\\${c}`);

function pageStream(p: ThemePieceSpec, n: number): string {
  const w = p.width * PT, h = p.height * PT;
  const m = Math.min(w, h), line = Math.max(1, m * 0.01), inset = line * 2;
  const ops = ['q', '0.72 0.72 0.72 RG', `${line.toFixed(2)} w`, `[${(line * 4).toFixed(2)} ${(line * 3).toFixed(2)}] 0 d`];
  if (p.id === 'dice') {
    const cw = (w - inset * 2) / 6;
    for (let k = 0; k < 6; k++) ops.push(`${(inset + k * cw + line * 2).toFixed(2)} ${(inset + line * 2).toFixed(2)} ${(cw - line * 4).toFixed(2)} ${(h - inset * 2 - line * 4).toFixed(2)} re S`);
  } else if (hasShape(p.id)) {
    ops.push(...shapePdf(p.id, inset, inset, w - inset * 2, h - inset * 2, h), 'S');
  } else if (isRound(p)) {
    const r = m / 2 - inset, cx = w / 2, cy = h / 2, k = 0.5523 * r;
    const f = (x: number) => x.toFixed(2);
    ops.push(`${f(cx + r)} ${f(cy)} m`,
      `${f(cx + r)} ${f(cy + k)} ${f(cx + k)} ${f(cy + r)} ${f(cx)} ${f(cy + r)} c`,
      `${f(cx - k)} ${f(cy + r)} ${f(cx - r)} ${f(cy + k)} ${f(cx - r)} ${f(cy)} c`,
      `${f(cx - r)} ${f(cy - k)} ${f(cx - k)} ${f(cy - r)} ${f(cx)} ${f(cy - r)} c`,
      `${f(cx + k)} ${f(cy - r)} ${f(cx + r)} ${f(cy - k)} ${f(cx + r)} ${f(cy)} c`, 'S');
  } else {
    ops.push(`${inset.toFixed(2)} ${inset.toFixed(2)} ${(w - inset * 2).toFixed(2)} ${(h - inset * 2).toFixed(2)} re S`);
  }
  ops.push('Q');
  ops.push(...zonesPdf(p, w, h, line));
  // The piece's name and size, then what it is for (a power-up's power),
  // wrapped to the page so nothing runs off a small page.
  const size = Math.max(5, Math.min(12, m * 0.045));
  const max = Math.max(12, Math.floor((w - inset * 6) / (size * 0.52)));
  const wrapText = (text: string) => { const out: string[] = []; let cur = ''; for (const wd of clean(text).split(' ')) { if ((cur + ' ' + wd).trim().length > max && cur) { out.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); } if (cur) out.push(cur); return out; };
  const lines = [...wrapText(`${n}. ${p.label}, ${p.width} x ${p.height} px`), ...(p.hint ? wrapText(p.hint) : [])].slice(0, Math.max(2, Math.floor((h * 0.45) / (size * 1.3))));
  lines.forEach((ln, i) => ops.push('BT', '0.6 0.6 0.6 rg', `/F1 ${size.toFixed(1)} Tf`, `1 0 0 1 ${(inset * 3).toFixed(2)} ${(h - inset * 3 - size - i * size * 1.3).toFixed(2)} Tm`, `(${ln}) Tj`, 'ET'));
  return ops.join('\n');
}

// A background's game board areas, solid black with a white label, and the
// gray checks where some screens cut it off (teacher, 2026-12-04).
function zonesPdf(p: ThemePieceSpec, w: number, h: number, line: number): string[] {
  const ops: string[] = [];
  const f = (x: number) => x.toFixed(2);
  const { covered, safe } = boardZones(p, { x: 0, y: 0, width: w, height: h });
  // PDF pages count up from the bottom.
  const text = (s: string, x: number, y: number, size: number, gray: number, center = false) =>
    ops.push('BT', `${gray} g`, `/F1 ${f(size)} Tf`, `1 0 0 1 ${f(center ? x - s.length * size * 0.27 : x)} ${f(y)} Tm`, `(${clean(s)}) Tj`, 'ET');
  const small = Math.min(w, h);
  const words = zoneWords(covered);
  // The parts some screens cut off: light gray checks (clipped to the whole
  // page minus the part every screen shows) with a solid black outline
  // (owner, 2026-12-04). Under the black areas.
  if (safe) {
    const cell = checkCell({ width: w, height: h });
    const sy = h - safe.y - safe.height;
    ops.push('q', `0 0 ${f(w)} ${f(h)} re ${f(safe.x)} ${f(sy)} ${f(safe.width)} ${f(safe.height)} re W* n`, '0.83 g');
    for (let r = 0; r * cell < h; r++) for (let c = r % 2; c * cell < w; c += 2) ops.push(`${f(c * cell)} ${f(h - (r + 1) * cell)} ${f(cell)} ${f(cell)} re`);
    ops.push('f', 'Q', 'q', '0 G', `${f(line)} w`, `${f(safe.x)} ${f(sy)} ${f(safe.width)} ${f(safe.height)} re S`, `${f(line / 2)} ${f(line / 2)} ${f(w - line)} ${f(h - line)} re S`, 'Q');
  }
  // Every black shape, then the labels on top.
  for (const z of covered) {
    ops.push('q', '0 g');
    if (z.round) {
      const cx = z.x + z.width / 2, cy = h - z.y - z.height / 2, rx = z.width / 2, ry = z.height / 2, kx = 0.5523 * rx, ky = 0.5523 * ry;
      ops.push(`${f(cx + rx)} ${f(cy)} m`, `${f(cx + rx)} ${f(cy + ky)} ${f(cx + kx)} ${f(cy + ry)} ${f(cx)} ${f(cy + ry)} c`, `${f(cx - kx)} ${f(cy + ry)} ${f(cx - rx)} ${f(cy + ky)} ${f(cx - rx)} ${f(cy)} c`,
        `${f(cx - rx)} ${f(cy - ky)} ${f(cx - kx)} ${f(cy - ry)} ${f(cx)} ${f(cy - ry)} c`, `${f(cx + kx)} ${f(cy - ry)} ${f(cx + rx)} ${f(cy - ky)} ${f(cx + rx)} ${f(cy)} c`, 'f');
    } else ops.push(`${f(z.x)} ${f(h - z.y - z.height)} ${f(z.width)} ${f(z.height)} re f`);
    ops.push('Q');
  }
  covered.forEach((z, i) => {
    if (!words[i].key) return;
    const { size, lines } = zoneLabel(z, t(words[i].key!), small * 0.075);
    if (size >= small * 0.018) lines.forEach((l, k) => text(l, z.x + z.width / 2, h - (z.y + z.height / 2 + size * 0.35 + (k - (lines.length - 1) / 2) * size * 1.15), size, 1, true));
  });
  // "May be cut off" on a white tag in the checks, off the board; turned up
  // a side band when only a side is cut off.
  if (safe) {
    const size = Math.max(6, small * 0.03), crop = t('builder.zone.crop');
    // Clear of the piece name and size in the top left corner.
    const spot = notePlace(covered, safe, { x: line * 2, y: line * 2, width: w - line * 4, height: h - line * 4 }, size, crop.length, [{ x: 0, y: 0, width: w * 0.6, height: h * 0.14 }]);
    if (spot) {
      const cx = spot.x + spot.width / 2, cy = h - spot.y - spot.height / 2;
      const long = spot.turned ? spot.height : spot.width, short = spot.turned ? spot.width : spot.height, r = short / 2, k = 0.5523 * r;
      // The tag: a pill, drawn flat round its center, then turned.
      const m = spot.turned ? `0 1 -1 0 ${f(cx)} ${f(cy)}` : `1 0 0 1 ${f(cx)} ${f(cy)}`;
      const a = long / 2 - r;
      ops.push('q', `${m} cm`, '1 g', '0 G', `${f(Math.max(0.5, line * 0.6))} w`,
        `${f(-a)} ${f(-r)} m`, `${f(a)} ${f(-r)} l`, `${f(a + k)} ${f(-r)} ${f(a + r)} ${f(-k)} ${f(a + r)} 0 c`, `${f(a + r)} ${f(k)} ${f(a + k)} ${f(r)} ${f(a)} ${f(r)} c`,
        `${f(-a)} ${f(r)} l`, `${f(-a - k)} ${f(r)} ${f(-a - r)} ${f(k)} ${f(-a - r)} 0 c`, `${f(-a - r)} ${f(-k)} ${f(-a - k)} ${f(-r)} ${f(-a)} ${f(-r)} c`, 'b',
        'BT', '0 g', `/F1 ${f(size)} Tf`, `1 0 0 1 ${f(-crop.length * size * 0.27)} ${f(-size * 0.36)} Tm`, `(${clean(crop)}) Tj`, 'ET', 'Q');
    }
  }
  return ops;
}

export function templatePdf(pieces: ThemePieceSpec[]): Uint8Array {
  // Objects: 1 catalog, 2 pages, 3 font, then a page and its stream per piece.
  const objects: string[] = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  const kids: string[] = [];
  pieces.forEach((p, i) => {
    const pageId = objects.length + 1, streamId = pageId + 1;
    const stream = pageStream(p, i + 1);
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${(p.width * PT).toFixed(2)} ${(p.height * PT).toFixed(2)}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamId} 0 R >>`);
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    kids.push(`${pageId} 0 R`);
  });
  objects[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pieces.length} >>`;
  let out = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(out);
}
