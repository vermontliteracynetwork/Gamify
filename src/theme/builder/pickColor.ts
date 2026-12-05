// The Theme Builder's eyedropper (owner, 2026-12-05: "a little eyedropper to
// the preview menu so it's easy for them to pick a color from their actual
// game"). The preview is drawn from page parts, so the color under a tap is
// read from what is there: a picture's own pixel, an SVG shape's fill, or a
// box's background. Works the same on every browser and on iPads, where the
// browser has no eyedropper of its own.

const SHAPES = new Set(['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line']);

export function toHex(css: string): string | null {
  const m = css.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)/);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? Number(m[4].slice(0, -1)) / 100 : Number(m[4]);
    if (a < 0.5) return null;
    return `#${[m[1], m[2], m[3]].map((v) => Math.round(Number(v)).toString(16).padStart(2, '0')).join('')}`;
  }
  const h = css.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(h)) return h;
  if (/^#[0-9a-f]{3}$/.test(h)) return `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`;
  return null;
}

function imagePixel(img: HTMLImageElement | SVGImageElement, x: number, y: number): string | null {
  try {
    const r = img.getBoundingClientRect();
    const src = img instanceof HTMLImageElement ? img.currentSrc || img.src : img.href.baseVal;
    const el = img instanceof HTMLImageElement ? img : Object.assign(new Image(), { src });
    const w = el.naturalWidth, h = el.naturalHeight;
    if (!w || !h || !r.width || !r.height) return null;
    // object-fit cover and contain both keep the middle; read the picture as drawn.
    const fit = img instanceof HTMLImageElement ? getComputedStyle(img).objectFit : 'contain';
    const s = fit === 'cover' ? Math.max(r.width / w, r.height / h) : fit === 'fill' ? NaN : Math.min(r.width / w, r.height / h);
    const px = Number.isNaN(s) ? (x - r.left) / r.width * w : (x - r.left - (r.width - w * s) / 2) / s;
    const py = Number.isNaN(s) ? (y - r.top) / r.height * h : (y - r.top - (r.height - h * s) / 2) / s;
    if (px < 0 || py < 0 || px >= w || py >= h) return null;
    const c = document.createElement('canvas');
    c.width = 1; c.height = 1;
    const g = c.getContext('2d');
    if (!g) return null;
    g.drawImage(el, Math.floor(px), Math.floor(py), 1, 1, 0, 0, 1, 1);
    const [R, G, B, A] = g.getImageData(0, 0, 1, 1).data;
    if (A < 128) return null;
    return toHex(`rgb(${R}, ${G}, ${B})`);
  } catch {
    return null;
  }
}

// The color showing at a point inside `within`, top layer first.
export function colorAt(x: number, y: number, within: Element): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    if (!within.contains(el)) continue;
    if (el instanceof HTMLImageElement || el instanceof SVGImageElement) {
      const c = imagePixel(el, x, y);
      if (c) return c;
      continue;
    }
    const style = getComputedStyle(el);
    if (SHAPES.has(el.tagName.toLowerCase())) {
      const c = style.fill && !style.fill.startsWith('url') ? toHex(style.fill) : null;
      if (c && Number(style.fillOpacity || 1) >= 0.5 && Number(style.opacity || 1) >= 0.5) return c;
      continue;
    }
    const c = toHex(style.backgroundColor);
    if (c) return c;
  }
  return null;
}
