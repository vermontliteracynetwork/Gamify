import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import regular from '@fontsource/inclusive-sans/files/inclusive-sans-latin-400-normal.woff2?url';
import bold from '@fontsource/inclusive-sans/files/inclusive-sans-latin-700-normal.woff2?url';
import type { ThemePieceSpec } from '../types';
import { PAGE, sideways } from './template';
import { TemplateSheet } from './TemplatePage';

// The printable pages as one PDF to download (owner, 2026-12-04: "the blank
// pages button needs to turn into download pdf"): every page is US Letter,
// upright, edge to edge, exactly as the photo reader expects, so it prints
// right at 100% from any device or PDF app with no browser print settings to
// get wrong. A sideways sheet (a background) is turned a quarter round on its
// page, the same way the browser prints it. Each page is a picture of the
// sheet at 200 dpi. Written by hand like the digital design PDF, no library.

const enc = new TextEncoder();

async function fontFace(): Promise<string> {
  const b64 = async (url: string) => {
    const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
    let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return btoa(s);
  };
  try {
    const [r, b] = await Promise.all([b64(regular), b64(bold)]);
    return `@font-face{font-family:'Inclusive Sans';font-weight:400;src:url(data:font/woff2;base64,${r}) format('woff2')}@font-face{font-family:'Inclusive Sans';font-weight:700;src:url(data:font/woff2;base64,${b}) format('woff2')}`;
  } catch { return ''; } // offline: the system font still prints every page
}

async function sheetJpeg(piece: ThemePieceSpec, gameName: string, page: number, total: number, css: string): Promise<Uint8Array> {
  let svg = renderToStaticMarkup(createElement(TemplateSheet, { gameName, piece, page, total }));
  svg = svg.replace(/^<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/>/, `><style>${css}</style>`);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const cv = document.createElement('canvas'); cv.width = PAGE.width; cv.height = PAGE.height;
    const ctx = cv.getContext('2d')!;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    if (sideways(piece)) { ctx.translate(PAGE.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(img, 0, 0, PAGE.height, PAGE.width); }
    else ctx.drawImage(img, 0, 0, PAGE.width, PAGE.height);
    const blob = await new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('page'))), 'image/jpeg', 0.9));
    return new Uint8Array(await blob.arrayBuffer());
  } finally { URL.revokeObjectURL(url); }
}

// A PDF of full-page JPEG pictures, one per Letter page (612 x 792 pt).
export function jpegPagesPdf(pages: Uint8Array[]): Blob {
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let size = 0;
  const put = (p: Uint8Array | string) => { const b = typeof p === 'string' ? enc.encode(p) : p; parts.push(b); size += b.length; };
  const obj = (n: number, body: (Uint8Array | string)[]) => { offsets[n] = size; put(`${n} 0 obj\n`); body.forEach(put); put('\nendobj\n'); };
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const n = pages.length;
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  obj(2, [`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`]);
  pages.forEach((jpg, i) => {
    const pg = 3 + i * 3, content = `q 612 0 0 792 0 0 cm /Im0 Do Q`;
    obj(pg, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im0 ${pg + 2} 0 R >> >> /Contents ${pg + 1} 0 R >>`]);
    obj(pg + 1, [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`]);
    obj(pg + 2, [`<< /Type /XObject /Subtype /Image /Width ${PAGE.width} /Height ${PAGE.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, '\nendstream']);
  });
  const xref = size, count = 3 + n * 3;
  let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let k = 1; k < count; k++) table += `${String(offsets[k]).padStart(10, '0')} 00000 n \n`;
  put(`${table}trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

export async function printPagesPdf(gameName: string, pieces: ThemePieceSpec[]): Promise<Blob> {
  const css = await fontFace();
  const jpgs: Uint8Array[] = [];
  for (let i = 0; i < pieces.length; i++) jpgs.push(await sheetJpeg(pieces[i], gameName, i + 1, pieces.length, css));
  return jpegPagesPdf(jpgs);
}
