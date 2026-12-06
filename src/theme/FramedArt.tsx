import { useEffect, useState } from 'react';

// The automatic template border on custom-theme art (owner, 2026-12-05,
// queue 304: "all the art from custom themes should get a boarder that comes
// with our templates ... game spaces and player icons will have an automatic
// border ... power ups have the ability to have a transparent background but
// if they arent, they should be circle and have an auto black boarder like
// the others"). One shared piece for power-ups, player icons and player
// pieces: a picture with a see-through background shows as drawn; any other
// picture is cut to a circle with the black outline the templates print.
// (Board Game spaces and cards already wear that outline in their games.)
const seen = new Map<string, boolean>();

// True when the picture's edge is solid (no see-through background).
export function edgeIsSolid(rgba: Uint8ClampedArray, w: number, h: number): boolean {
  let solid = 0, n = 0;
  const at = (x: number, y: number) => rgba[(y * w + x) * 4 + 3];
  for (let x = 0; x < w; x++) { n += 2; if (at(x, 0) > 200) solid++; if (at(x, h - 1) > 200) solid++; }
  for (let y = 1; y < h - 1; y++) { n += 2; if (at(0, y) > 200) solid++; if (at(w - 1, y) > 200) solid++; }
  return n > 0 && solid / n > 0.9;
}

function check(src: string): Promise<boolean> {
  if (seen.has(src)) return Promise.resolve(seen.get(src)!);
  if (src.startsWith('data:image/jpeg')) { seen.set(src, true); return Promise.resolve(true); }
  return new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      const S = 48;
      const c = document.createElement('canvas'); c.width = S; c.height = S;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      let solid = false;
      try { if (ctx) { ctx.drawImage(img, 0, 0, S, S); solid = edgeIsSolid(ctx.getImageData(0, 0, S, S).data, S, S); } } catch { solid = false; }
      seen.set(src, solid); done(solid);
    };
    img.onerror = () => { seen.set(src, false); done(false); };
    img.src = src;
  });
}

export function useSolidEdge(src: string | undefined): boolean {
  const [solid, setSolid] = useState(() => (src ? seen.get(src) ?? src.startsWith('data:image/jpeg') : false));
  useEffect(() => {
    let live = true;
    if (src) void check(src).then((v) => { if (live) setSolid(v); });
    return () => { live = false; };
  }, [src]);
  return solid;
}

export default function FramedArt({ src, size, className = '' }: { src: string; size: number | string; className?: string }) {
  const solid = useSolidEdge(src);
  const px = typeof size === 'number' ? size : undefined;
  const ring = px ? `${Math.max(2, Math.round(px * 0.06))}px` : 'max(2px, 0.18rem)';
  return solid
    ? <img src={src} alt="" aria-hidden="true" draggable="false" className={`rounded-full object-cover shrink-0 bg-white ${className}`} style={{ width: size, height: size, border: `${ring} solid var(--ink, #1d1a33)`, boxSizing: 'border-box' }} data-framed="circle" />
    : <img src={src} alt="" aria-hidden="true" draggable="false" className={`object-contain shrink-0 ${className}`} style={{ width: size, height: size }} />;
}
