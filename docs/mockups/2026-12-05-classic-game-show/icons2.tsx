// Round icons, round 2 (owner, 2026-12-05: "stop putting the white curved line
// everywhere. i said they must be perfectly circle and fill the space and also
// make it look more handdrawn, natural and human"). A perfect circle edge, the
// picture filling all of it, no shine marks, and colored-pencil texture in
// every fill: light and dark crayon strokes that break up on the paper grain,
// and color built up at the edges, like the /brand power-up cards.
import type { ReactNode } from 'react';

const P = {
  lavender: '#ddd6ff', sky: '#4ba3e8', crystal: '#bfdff3', pink: '#f055a5', blush: '#ffd3e6', lemon: '#fabe37',
  butter: '#fff1b8', orange: '#ff9b28', peach: '#ffd9b3', kelly: '#22b04a', grape: '#6a45f0', ink: '#1d1a33', paper: '#fffaf0', brown: '#5a3520',
};
const hex = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mix = (a: string, b: string, t: number) => '#' + hex(a).map((v, k) => Math.round(v + (hex(b)[k] - v) * t).toString(16).padStart(2, '0')).join('');
const light = (c: string) => mix(c, '#ffffff', 0.45);
const dark = (c: string) => mix(c, '#1d1a33', 0.32);

const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
function wedge(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return `M${cx} ${cy} L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`;
}
function wavy(cx: number, cy: number, r: number, amp: number, n: number, phase = 0) {
  const N = n * 6; const pts: [number, number][] = [];
  for (let k = 0; k < N; k++) { const a = (k / N) * Math.PI * 2 + phase; const rad = r + amp * Math.sin(n * a); pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < N; k++) {
    const p0 = pts[(k - 1 + N) % N], p1 = pts[k], p2 = pts[(k + 1) % N], p3 = pts[(k + 2) % N];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + ' Z';
}

// Seeded so every render draws the same strokes.
function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// Hand strokes across the 100 grid: slightly bowed, uneven gaps, uneven widths.
function strokes(seed: number, angle: number, gap: number) {
  const r = rng(seed); const out: { d: string; w: number }[] = [];
  const rad = (angle * Math.PI) / 180, ux = Math.cos(rad), uy = Math.sin(rad), vx = -uy, vy = ux;
  for (let t = -75; t < 75; t += gap * (0.7 + r() * 0.6)) {
    const cx = 50 + vx * t, cy = 50 + vy * t, len = 80 + r() * 20, bow = (r() - 0.5) * 6;
    const x0 = cx - ux * len, y0 = cy - uy * len, x1 = cx + ux * len, y1 = cy + uy * len;
    out.push({ d: `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${(cx + vx * bow).toFixed(1)} ${(cy + vy * bow).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`, w: 1.1 + r() * 1.4 });
  }
  return out;
}

let uid = 0;
// One colored-pencil fill: flat base, light strokes one way, a few dark ones
// across, color pressed harder at the edge. The strokes break on paper grain.
function Tex({ d, c, seed = 1, rule, edge = 0.35 }: { d: string; c: string; seed?: number; rule?: 'evenodd'; edge?: number }) {
  const id = `t${++uid}`;
  return (
    <g>
      <clipPath id={id}><path d={d} clipRule={rule} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={c} fillRule={rule} />
        <g filter="url(#grain)" fill="none" strokeLinecap="round">
          {strokes(seed, -32, 3.6).map((s, k) => <path key={k} d={s.d} stroke={light(c)} strokeWidth={s.w} opacity={0.75} />)}
          {strokes(seed + 7, 52, 8).map((s, k) => <path key={`d${k}`} d={s.d} stroke={dark(c)} strokeWidth={s.w * 0.8} opacity={0.35} />)}
        </g>
        <path d={d} fill="none" stroke={dark(c)} strokeWidth={7} opacity={edge} filter="url(#grain)" />
      </g>
    </g>
  );
}
// Ink in the art: felt-tip, round ends (the hand wobble comes from the group filter).
const Ink = ({ d, w = 3.2, c = P.ink }: { d: string; w?: number; c?: string }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Edge = ({ d, w = 3.2, rule }: { d: string; w?: number; rule?: 'evenodd' }) => <path d={d} fill="none" fillRule={rule} stroke={P.ink} strokeWidth={w} strokeLinejoin="round" />;
const Dot = ({ x, y, rx, ry = rx, c }: { x: number; y: number; rx: number; ry?: number; c: string }) => <path d={ell(x, y, rx, ry)} fill={c} />;

const FULL = circ(50, 50, 47);

export const ICONS2: { id: string; name: string; art: () => ReactNode }[] = [
  { id: 'beach-ball', name: 'Beach ball', art: () => (<>
    {[P.pink, P.paper, P.sky, P.lemon, P.paper, P.kelly].map((c, k) => <Tex key={k} d={wedge(50, 50, 52, -90 + k * 60, -30 + k * 60)} c={c} seed={10 + k} />)}
    {[0, 1, 2, 3, 4, 5].map((k) => { const a = ((-90 + k * 60) * Math.PI) / 180; return <Ink key={k} d={`M${50 + 9 * Math.cos(a)} ${50 + 9 * Math.sin(a)} L${50 + 50 * Math.cos(a)} ${50 + 50 * Math.sin(a)}`} w={2.8} />; })}
    <Tex d={circ(50, 50, 9)} c={P.paper} seed={19} /><Edge d={circ(50, 50, 9)} w={2.8} />
  </>) },
  { id: 'donut', name: 'Pink frosted donut', art: () => (<>
    <Tex d={FULL} c={P.peach} seed={21} edge={0.6} />
    <Tex d={wavy(50, 50, 35, 2.6, 9, 0.3)} c={P.pink} seed={22} /><Edge d={wavy(50, 50, 35, 2.6, 9, 0.3)} w={3} />
    <Tex d={circ(50, 50, 13)} c={P.peach} seed={23} edge={0.5} /><Edge d={circ(50, 50, 13)} w={3} />
    <Tex d={circ(50, 52, 7.5)} c={P.orange} seed={24} edge={0.7} /><Edge d={circ(50, 52, 7.5)} w={2.6} />
    {[[30, 34, -30, P.lemon], [64, 27, 20, P.sky], [73, 52, -60, P.paper], [62, 73, 40, P.kelly], [35, 71, -10, P.lemon], [23, 54, 70, P.lavender], [46, 24, 80, P.paper], [77, 37, -20, P.lemon], [48, 78, 10, P.sky]].map(([x, y, r, c], k) => (
      <g key={k} transform={`rotate(${r} ${x} ${y})`}><path d={`M${Number(x) - 4} ${y} L${Number(x) + 4} ${y}`} stroke={P.ink} strokeWidth={5.4} strokeLinecap="round" /><path d={`M${Number(x) - 4} ${y} L${Number(x) + 4} ${y}`} stroke={c as string} strokeWidth={2.8} strokeLinecap="round" /></g>
    ))}
  </>) },
  { id: 'chicken', name: 'Chicken head', art: () => (<>
    <Tex d={FULL} c={P.lemon} seed={31} edge={0.5} />
    <Tex d="M31 31 C27 19 36 11 42 18 C43 7 57 6 58 16 C63 8 75 14 70 27 C69 32 63 34 50 34 C38 34 32 33 31 31 Z" c={P.pink} seed={32} /><Edge d="M31 31 C27 19 36 11 42 18 C43 7 57 6 58 16 C63 8 75 14 70 27 C69 32 63 34 50 34 C38 34 32 33 31 31 Z" />
    <Dot x={37} y={49} rx={5.5} ry={6.5} c={P.ink} /><Dot x={63} y={49} rx={5.5} ry={6.5} c={P.ink} />
    <Dot x={38.6} y={46.8} rx={1.8} c={P.paper} /><Dot x={64.6} y={46.8} rx={1.8} c={P.paper} />
    <Tex d={ell(25, 61, 6, 3.8)} c={P.pink} seed={33} edge={0} /><Tex d={ell(75, 61, 6, 3.8)} c={P.pink} seed={34} edge={0} />
    <Tex d="M50 74 C44 74 43 81 46 85 C48 88 52 88 54 85 C57 81 56 74 50 74 Z" c={P.pink} seed={35} /><Edge d="M50 74 C44 74 43 81 46 85 C48 88 52 88 54 85 C57 81 56 74 50 74 Z" />
    <Tex d="M39 61 L50 53 L61 61 L50 70 Z" c={P.orange} seed={36} /><Edge d="M39 61 L50 53 L61 61 L50 70 Z" />
    <Ink d="M40 61 H60" w={2.2} />
    <Ink d="M14 70 C18 74 22 74 25 71 M86 70 C82 74 78 74 75 71" w={2.4} />
  </>) },
  { id: 'basketball', name: 'Basketball', art: () => (<>
    <Tex d={FULL} c={P.orange} seed={41} edge={0.55} />
    <Ink d="M50 2 C49 30 51 70 50 98 M2 50 C30 49 70 51 98 50" w={3} />
    <Ink d="M20 9 C37 30 37 70 20 91 M80 9 C63 30 63 70 80 91" w={3} />
  </>) },
  { id: 'pizza', name: 'Pepperoni pizza', art: () => (<>
    <Tex d={FULL} c={P.orange} seed={51} edge={0.6} />
    <Tex d={wavy(50, 50, 38, 1.8, 11, 0.4)} c={P.lemon} seed={52} /><Edge d={wavy(50, 50, 38, 1.8, 11, 0.4)} w={2.8} />
    <Ink d="M50 12 V88 M17 31 L83 69 M17 69 L83 31" w={2} />
    {[[36, 29], [64, 29], [26, 51], [50, 50], [74, 51], [37, 72], [63, 72]].map(([x, y], k) => (
      <g key={k}><Tex d={circ(x, y, 7.4)} c={P.pink} seed={53 + k} edge={0.5} /><Edge d={circ(x, y, 7.4)} w={2.4} /><Dot x={x - 2} y={y - 2} rx={1.2} c={P.ink} /><Dot x={x + 2.5} y={y + 2} rx={1.2} c={P.ink} /></g>
    ))}
    {[[44, 39], [57, 61], [31, 40], [69, 62], [50, 25], [48, 77]].map(([x, y], k) => <Dot key={k} x={x} y={y} rx={2.4} ry={1.5} c={P.kelly} />)}
  </>) },
  { id: 'lemon', name: 'Lemon slice', art: () => (<>
    <Tex d={FULL} c={P.lemon} seed={61} edge={0.6} />
    <Tex d={circ(50, 50, 39)} c={P.butter} seed={62} edge={0.15} /><Edge d={circ(50, 50, 39)} w={2.6} />
    {Array.from({ length: 8 }, (_, k) => {
      const m = -90 + k * 45 + 22.5, a = (m * Math.PI) / 180, cx = 50 + 5 * Math.cos(a), cy = 50 + 5 * Math.sin(a);
      const d = wedge(cx, cy, 31, m - 16, m + 16);
      return <g key={k}><Tex d={d} c={P.lemon} seed={63 + k} edge={0.3} /><Edge d={d} w={2.4} /></g>;
    })}
    {[[50, 31], [69, 50], [50, 69], [31, 50]].map(([x, y], k) => <path key={k} d={ell(x, y, 1.6, 2.8)} fill={P.paper} stroke={P.ink} strokeWidth={1} transform={`rotate(${k * 90 + 45} ${x} ${y})`} />)}
  </>) },
  { id: 'bunny', name: 'Bunny face', art: () => (<>
    <Tex d={FULL} c={P.lavender} seed={71} edge={0.5} />
    <Tex d="M24 -6 C16 10 20 30 32 36 C42 30 42 8 34 -6 Z" c={P.lavender} seed={72} /><Edge d="M24 -6 C16 10 20 30 32 36 C42 30 42 8 34 -6 Z" />
    <Tex d="M76 -6 C84 10 80 30 68 36 C58 30 58 8 66 -6 Z" c={P.lavender} seed={73} /><Edge d="M76 -6 C84 10 80 30 68 36 C58 30 58 8 66 -6 Z" />
    <Tex d="M27 4 C24 14 26 25 32 29 C36 25 37 12 33 4 Z" c={P.pink} seed={74} edge={0.2} />
    <Tex d="M73 4 C76 14 74 25 68 29 C64 25 63 12 67 4 Z" c={P.pink} seed={75} edge={0.2} />
    <Tex d={ell(50, 71, 21, 16)} c={P.paper} seed={76} edge={0.2} />
    <Dot x={36} y={53} rx={5.5} ry={6.5} c={P.ink} /><Dot x={64} y={53} rx={5.5} ry={6.5} c={P.ink} />
    <Dot x={37.6} y={50.8} rx={1.8} c={P.paper} /><Dot x={65.6} y={50.8} rx={1.8} c={P.paper} />
    <Tex d={ell(23, 63, 5.5, 3.4)} c={P.pink} seed={77} edge={0} /><Tex d={ell(77, 63, 5.5, 3.4)} c={P.pink} seed={78} edge={0} />
    <Tex d="M44.5 62 H55.5 C55.5 66 52.5 68 50 68 C47.5 68 44.5 66 44.5 62 Z" c={P.pink} seed={79} edge={0} /><Edge d="M44.5 62 H55.5 C55.5 66 52.5 68 50 68 C47.5 68 44.5 66 44.5 62 Z" w={2.4} />
    <Ink d="M50 68 V72 M42 72 C45 76 50 75 50 72 C50 75 55 76 58 72" w={2.4} />
    <path d="M46 74 H54 V80 C54 81.5 53 82 52 82 H48 C47 82 46 81.5 46 80 Z" fill={P.paper} stroke={P.ink} strokeWidth={2} />
    <Ink d="M50 74.5 V81.5" w={1.4} />
    <Ink d="M30 71 L12 69 M30 75 L13 80 M70 71 L88 69 M70 75 L87 80" w={1.7} />
  </>) },
  { id: 'cookie', name: 'Chocolate chip cookie', art: () => (<>
    <Tex d={FULL} c={P.peach} seed={81} edge={0.7} />
    {[[27, 40, 3], [60, 32, 2.6], [42, 62, 2.8], [70, 62, 2.4], [24, 72, 2.2]].map(([x, y, r], k) => <Tex key={`b${k}`} d={wavy(x, y, r * 1.6, 0.6, 3, k)} c={mix(P.peach, P.orange, 0.45)} seed={90 + k} edge={0} />)}
    {[[32, 28, 6], [62, 20, 5], [76, 50, 6], [50, 44, 5.5], [24, 56, 5], [56, 70, 6], [76, 74, 4.5], [36, 82, 4.5], [46, 12, 3.5], [14, 40, 3.5], [88, 32, 3], [44, 94, 3]].map(([x, y, r], k) => (
      <g key={k}><Tex d={wavy(x, y, r, 1, 3, k)} c={P.brown} seed={100 + k} edge={0.2} /><Edge d={wavy(x, y, r, 1, 3, k)} w={2} /></g>
    ))}
    <Ink d="M20 34 C22 32 24 33 25 35 M64 38 C66 36 68 37 69 39 M38 60 C40 58 42 59 43 61 M66 88 C68 86 70 87 71 89" w={1.6} c={mix(P.orange, P.ink, 0.35)} />
  </>) },
  { id: 'dumpling', name: 'Gold squishy dumpling', art: () => (<>
    <Tex d={FULL} c={P.lemon} seed={111} edge={0.55} />
    <Tex d="M0 72 C20 66 80 66 100 72 V100 H0 Z" c={P.peach} seed={112} edge={0.3} /><Edge d="M0 72 C20 66 80 66 100 72" w={3} />
    <Ink d="M0 83 C30 79 70 79 100 83 M0 93 C30 90 70 90 100 93" w={2.2} c={P.orange} />
    <Ink d="M16 72 V100 M34 70 V100 M50 83 V91 M66 70 V100 M84 72 V100" w={2} c={P.orange} />
    <Ink d="M50 7 C47 16 42 22 36 27 M50 7 C50 16 50 22 50 28 M50 7 C53 16 58 22 64 27 M50 7 C44 14 33 19 24 26 M50 7 C56 14 67 19 76 26" w={2.4} />
    <Tex d={circ(50, 7, 4)} c={P.lemon} seed={113} edge={0.4} /><Edge d={circ(50, 7, 4)} w={2.2} />
    <Ink d="M32 46 C35 41 40 41 43 46 M57 46 C60 41 65 41 68 46" w={2.8} />
    <path d="M43 51 H57 C57 58 53 61.5 50 61.5 C47 61.5 43 58 43 51 Z" fill={P.ink} />
    <path d="M46 57.5 C48 55.5 52 55.5 54 57.5 C53 60 47 60 46 57.5 Z" fill={P.pink} />
    <Tex d={ell(27, 55, 6, 3.6)} c={P.orange} seed={114} edge={0} /><Tex d={ell(73, 55, 6, 3.6)} c={P.orange} seed={115} edge={0} />
    {[[22, 38], [78, 38], [38, 32], [63, 33], [14, 56], [86, 56], [36, 64], [65, 64]].map(([x, y], k) => <Dot key={k} x={x} y={y} rx={1.4} c={k % 2 ? P.paper : P.butter} />)}
  </>) },
  { id: 'smiley', name: 'Yellow smiley face', art: () => (<>
    <Tex d={FULL} c={P.lemon} seed={121} edge={0.55} />
    <Dot x={36} y={39} rx={5} ry={8} c={P.ink} /><Dot x={64} y={39} rx={5} ry={8} c={P.ink} />
    <Ink d="M24 57 C32 77 68 77 76 57" w={4.6} />
    <Ink d="M21 54 C22 58 24 59 27 58 M79 54 C78 58 76 59 73 58" w={3} />
  </>) },
];

// The icon: the picture clipped to a PERFECT circle that it fills, one even
// ink ring drawn last (outside the wobble, so the circle stays true).
export function RoundIcon({ art, size, seed }: { art: () => ReactNode; size: number; seed: number }) {
  const id = `ri${++uid}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: 'block' }}>
      <defs>
        <clipPath id={`${id}c`}><path d={circ(50, 50, 46)} /></clipPath>
        <filter id={`${id}w`} x="-20" y="-20" width="140" height="140" filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g clipPath={`url(#${id}c)`}><g filter={`url(#${id}w)`}>{art()}</g></g>
      <circle cx="50" cy="50" r="46" fill="none" stroke={P.ink} strokeWidth={4.4} />
    </svg>
  );
}
// Shared once per page: the paper grain that breaks up the pencil strokes.
export const GrainDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }}>
    <filter id="grain" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.5" result="mask" />
      <feComposite in="SourceGraphic" in2="mask" operator="in" result="broken" />
      <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="1" seed="9" result="w" />
      <feDisplacementMap in="broken" in2="w" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
);
