import { getGame } from '../games/registry';
import { isSolid } from './builder/template';
import type { GameTheme } from './types';

// The automatic look at a shared theme's pictures (owner, 2026-12-06, queue
// 330: "standards like quality of design, inappropriate imagery or language,
// contrast and color selections (making sure filling in full space and not
// leaving white space)"). It reads every picture's pixels in the browser and
// holds the theme for the owner when a picture:
// - leaves white space: a piece that fills its shape (backgrounds, boards,
//   spaces, cards, the cover) is more than a third blank, white or see-through;
// - is washed out: almost no light and dark difference (unreadable at a glance);
// - is too small: drawn far below the size the piece shows at, so it blurs.
// Never a strike: a picture problem is a fix, not a rule broken. Pictures that
// may show people are held by autoReview (photos), and the image AI check for
// inappropriate imagery runs on the server once it is set up (Waiting on you).
export interface PixelStats { blank: number; contrast: number }
export interface ArtFlag { piece: string; why: 'blank' | 'flat' | 'small' }

// One picture's pixels (RGBA): the share that is blank (see-through or near
// white) and the spread of its lightness (0 = one flat tone, about 0.5 = black
// and white halves).
export function pixelStats(rgba: Uint8ClampedArray): PixelStats {
  let blank = 0, drawn = 0, sum = 0, sq = 0;
  const n = rgba.length / 4;
  for (let i = 0; i < rgba.length; i += 4) {
    const [r, g, b, a] = [rgba[i], rgba[i + 1], rgba[i + 2], rgba[i + 3]];
    const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const grey = Math.max(r, g, b) - Math.min(r, g, b) < 16;
    if (a < 26 || (l > 0.94 && grey)) blank += 1;
    if (a >= 26) { drawn += 1; sum += l; sq += l * l; }
  }
  if (!drawn) return { blank: 1, contrast: 0 };
  const mean = sum / drawn;
  return { blank: n ? blank / n : 1, contrast: Math.sqrt(Math.max(0, sq / drawn - mean * mean)) };
}

export const BLANK_LIMIT = 0.34;
export const FLAT_LIMIT = 0.035;
export const SMALL_SHARE = 0.4; // under 40% of the piece's own size

export function judge(piece: string, solid: boolean, stats: PixelStats, size: { w: number; h: number }, want: { w: number; h: number }): ArtFlag | null {
  if (solid && stats.blank > BLANK_LIMIT) return { piece, why: 'blank' };
  if (stats.contrast < FLAT_LIMIT) return { piece, why: 'flat' };
  if (size.w < want.w * SMALL_SHARE && size.h < want.h * SMALL_SHARE) return { piece, why: 'small' };
  return null;
}

const SAMPLE = 96;
function load(src: string): Promise<HTMLImageElement | null> {
  return new Promise((done) => { const img = new Image(); img.onload = () => done(img); img.onerror = () => done(null); img.src = src; });
}
async function statsOf(img: HTMLImageElement): Promise<PixelStats | null> {
  const c = document.createElement('canvas'); c.width = SAMPLE; c.height = SAMPLE;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, SAMPLE, SAMPLE);
  try { return pixelStats(ctx.getImageData(0, 0, SAMPLE, SAMPLE).data); } catch { return null; }
}

// Every uploaded or drawn picture of the theme, checked. Pictures that cannot
// be read (another site's image) are skipped, not failed.
export async function reviewArt(th: GameTheme): Promise<ArtFlag[]> {
  const specs = getGame(th.gameId)?.themePieces ?? [];
  const jobs: { piece: string; src: string; solid: boolean; want: { w: number; h: number } }[] = [];
  for (const spec of specs) {
    const art = th.pieces?.[spec.id];
    if (art?.image) jobs.push({ piece: spec.label, src: art.image, solid: (art.clear === false) || (art.clear !== true && isSolid(spec)), want: { w: spec.width, h: spec.height } });
  }
  for (const it of th.items ?? []) if (it.image) jobs.push({ piece: it.name, src: it.image, solid: false, want: { w: 128, h: 128 } });
  if (th.backdrop.kind === 'image') jobs.push({ piece: 'Background', src: th.backdrop.src, solid: true, want: { w: 1280, h: 720 } });
  if (th.cover) jobs.push({ piece: 'Cover', src: th.cover, solid: true, want: { w: 400, h: 248 } });
  const flags: ArtFlag[] = [];
  for (const j of jobs) {
    const img = await load(j.src);
    if (!img) continue;
    const stats = await statsOf(img);
    if (!stats) continue;
    const f = judge(j.piece, j.solid, stats, { w: img.naturalWidth, h: img.naturalHeight }, j.want);
    if (f) flags.push(f);
  }
  return flags;
}

export function artWhy(flags: ArtFlag[]): string {
  const by = (w: ArtFlag['why']) => flags.filter((f) => f.why === w).map((f) => f.piece);
  const parts: string[] = [];
  const list = (xs: string[]) => xs.slice(0, 3).join(', ') + (xs.length > 3 ? ` and ${xs.length - 3} more` : '');
  if (by('blank').length) parts.push(`Leaves white space: ${list(by('blank'))} should fill the whole shape.`);
  if (by('flat').length) parts.push(`Washed out, hard to see: ${list(by('flat'))}.`);
  if (by('small').length) parts.push(`Too small, will look blurry: ${list(by('small'))}.`);
  return parts.join(' ');
}
