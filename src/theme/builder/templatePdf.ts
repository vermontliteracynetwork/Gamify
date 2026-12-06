import type { ThemePieceSpec } from '../types';
import { t } from '../../i18n';
import { boardZones, isPower, isRound } from './template';
import { zoneLabel, zoneWords } from './BoardZones';
import { hasShape, shapePdf } from './shapes';

// The digital template as one PDF (teacher, 2026-10-31): a page per piece at
// the piece's exact size, so a design app opens it as one project with every
// page the right size. Design apps read a PDF at 96 dpi, so a piece W px wide is a
// page W x 0.75 points wide. Each page holds its name in a corner (and a
// faint dashed guide when the piece is round or shaped); nothing else, never Classic art.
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
  }
  // No dotted border around the outside of a square or wide page (owner,
  // 2026-12-05: "all of the digital themes remove the dotted borders around
  // the outside and keep the text box where it is"). Round and shaped pieces
  // keep their dashed shape, which is not a border: it shows what gets cut.
  ops.push('Q');
  ops.push(...zonesPdf(p, w, h));
  // The piece's name and size, then what it is for (a power-up's power),
  // wrapped to the page so nothing runs off a small page.
  // The text shrinks until every line fits: a sentence is never cut (Quality
  // Reviewer, 2026-12-06: a long power-up lost its last words).
  let size = Math.max(5, Math.min(12, m * 0.045));
  const layout = (sz: number) => {
    const max = Math.max(12, Math.floor((w - inset * 6) / (sz * 0.52)));
    const wrapText = (text: string) => { const out: string[] = []; let cur = ''; for (const wd of clean(text).split(' ')) { if ((cur + ' ' + wd).trim().length > max && cur) { out.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); } if (cur) out.push(cur); return out; };
    return [...wrapText(`${n}. ${p.label}, ${p.width} x ${p.height} px`), ...(p.hint ? wrapText(p.hint) : []), ...(isPower(p) ? wrapText(t('builder.powerSeeThrough')) : [])];
  };
  const fits = (sz: number) => Math.max(2, Math.floor((h * 0.45) / (sz * 1.3)));
  let lines = layout(size);
  while (lines.length > fits(size) && size > 3) { size *= 0.9; lines = layout(size); }
  lines = lines.slice(0, fits(size));
  lines.forEach((ln, i) => ops.push('BT', '0.6 0.6 0.6 rg', `/F1 ${size.toFixed(1)} Tf`, `1 0 0 1 ${(inset * 3).toFixed(2)} ${(h - inset * 3 - size - i * size * 1.3).toFixed(2)} Tm`, `(${ln}) Tj`, 'ET'));
  return ops.join('\n');
}

// A background's game board areas, solid black with a white label; nothing
// else (owner, 2026-12-04: "cover only where the game is with a black area.
// otherwise, no checkers or anything so the space is actually usable").
function zonesPdf(p: ThemePieceSpec, w: number, h: number): string[] {
  const ops: string[] = [];
  const f = (x: number) => x.toFixed(2);
  const { covered } = boardZones(p, { x: 0, y: 0, width: w, height: h });
  // PDF pages count up from the bottom.
  const text = (s: string, x: number, y: number, size: number, gray: number, center = false) =>
    ops.push('BT', `${gray} g`, `/F1 ${f(size)} Tf`, `1 0 0 1 ${f(center ? x - s.length * size * 0.27 : x)} ${f(y)} Tm`, `(${clean(s)}) Tj`, 'ET');
  const small = Math.min(w, h);
  const words = zoneWords(covered);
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
