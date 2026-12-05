import { useEffect, useState, type CSSProperties } from 'react';

// Backgrounds are never cut off (owner, 2026-12-05: "If the game mode is turned
// to portrait mode, let's just keep the original sizing and just have it so
// like the most prominent color can fill the solid area on the bottom. So like
// we'll always recommend widescreen view ... We don't want our backgrounds to
// be weird and broken off."). On a wide screen a background picture fills as
// before; on a portrait screen it shows whole at the top, at its own shape,
// and the picture's most prominent color fills the rest below it. The sizes
// live in src/index.css (--photo-size, --photo-pos, .photo-fit), so every
// background follows the one rule.

const cache = new Map<string, string | null>();
const waiting = new Map<string, Promise<string | null>>();
// The picture with its bottom tenth fading into its fill, for portrait
// screens, so it never ends at a hard line (reviewer, 2026-12-05).
const faded = new Map<string, string>();
export const fadedPhoto = (src: string) => faded.get(src);

// A short, stable name for a picture, for its CSS variables.
export function photoKey(src: string): string {
  let h = 5381;
  for (let i = 0; i < src.length; i++) h = ((h << 5) + h + src.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function fade(img: HTMLImageElement, fill: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const w = Math.min(1600, img.naturalWidth), h = Math.round((img.naturalHeight / img.naturalWidth) * w);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      if (!g) return resolve(null);
      g.drawImage(img, 0, 0, w, h);
      const top = h * 0.88;
      const grad = g.createLinearGradient(0, top, 0, h);
      grad.addColorStop(0, `${fill}00`);
      grad.addColorStop(1, fill);
      g.fillStyle = grad;
      g.fillRect(0, top, w, h - top);
      c.toBlob((b) => resolve(b ? URL.createObjectURL(b) : null), 'image/jpeg', 0.9);
    } catch {
      resolve(null);
    }
  });
}

// The most prominent color along the picture's bottom edge, where the fill
// meets it, so the picture runs on into the fill without a seam.
export function prominentColor(src: string): Promise<string | null> {
  if (cache.has(src)) return Promise.resolve(cache.get(src)!);
  const had = waiting.get(src);
  if (had) return had;
  const p = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = 64, h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * 64));
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const g = c.getContext('2d');
        if (!g) return resolve(null);
        g.drawImage(img, 0, 0, w, h);
        const band = Math.max(1, Math.round(h * 0.12));
        const { data } = g.getImageData(0, h - band, w, band);
        const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue;
          const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
          const k = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
          k.n++; k.r += data[i]; k.g += data[i + 1]; k.b += data[i + 2];
          buckets.set(key, k);
        }
        let best: { n: number; r: number; g: number; b: number } | undefined;
        for (const k of buckets.values()) if (!best || k.n > best.n) best = k;
        const fill = best ? `#${[best.r, best.g, best.b].map((v) => Math.round(v / best!.n).toString(16).padStart(2, '0')).join('')}` : null;
        if (!fill) return resolve(null);
        void fade(img, fill).then((u) => { if (u) faded.set(src, u); resolve(fill); });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  }).then((c) => { cache.set(src, c); waiting.delete(src); return c; });
  waiting.set(src, p);
  return p;
}

// The fill for a background picture, once it is read (undefined until then).
export function usePhotoFill(src: string | undefined): string | undefined {
  const [fill, setFill] = useState<string | undefined>(() => (src ? cache.get(src) ?? undefined : undefined));
  useEffect(() => {
    if (!src) { setFill(undefined); return; }
    let live = true;
    void prominentColor(src).then((c) => { if (live) setFill(c ?? undefined); });
    return () => { live = false; };
  }, [src]);
  return fill;
}

// THE background-picture style: the picture over its fill color, sized by the
// screen's shape (cover on wide screens, whole at the top on portrait ones,
// fading into the fill). ThemedPage reads the theme's background picture and
// sets its fill and faded copy as --photo-fill-<key> and --photo-tall-<key>;
// src/index.css picks the wide or the faded picture by the screen's shape.
// `fill` is the picture's own fill when known, else the theme color given.
export function photoGround(src: string, fallback: string, opts: { fill?: string; pos?: string } = {}): CSSProperties {
  const key = photoKey(src);
  const tall = faded.get(src);
  return {
    backgroundColor: opts.fill ?? `var(--photo-fill-${key}, ${fallback})`,
    ['--photo-wide' as string]: `url("${src}")`,
    ['--photo-tall' as string]: tall ? `url("${tall}")` : `var(--photo-tall-${key}, url("${src}"))`,
    backgroundImage: 'var(--photo-now)',
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'var(--photo-size)',
    backgroundPosition: opts.pos ? `var(--photo-pos-portrait, ${opts.pos})` : 'var(--photo-pos)',
  };
}

// The CSS variables ThemedPage sets for its background picture.
export function photoVars(src: string | undefined, fill: string | undefined): Record<string, string> {
  if (!src || !fill) return {};
  const key = photoKey(src);
  const tall = faded.get(src);
  return { [`--photo-fill-${key}`]: fill, ...(tall ? { [`--photo-tall-${key}`]: `url("${tall}")` } : {}) };
}
