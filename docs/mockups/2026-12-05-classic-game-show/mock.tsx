// Classic redesign mockups (owner, 2026-12-05). Rendered to static HTML for
// her approval only; nothing here is wired into the app. Every piece is drawn
// with the crayon kit's own parts (Shell, Wax, Line, Shine) so it shares the
// power-ups' wobble, ink outline, flat fills and white shine.
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactNode } from 'react';
import { ICONS2, RoundIcon, GrainDefs } from './icons2';
import { Shell, Wax, Line, Shine, CrayonPowerUp, BlobPatch, Doodle, type DoodleKind } from '../../../src/brand/CrayonKit';

const P = {
  purple: '#7a88fe', periwinkle: '#b4c4fb', grape: '#6a45f0', lavender: '#ddd6ff', sky: '#4ba3e8', crystal: '#bfdff3',
  pink: '#f055a5', blush: '#ffd3e6', lemon: '#fabe37', butter: '#fff1b8', orange: '#ff9b28', peach: '#ffd9b3',
  kelly: '#22b04a', mint: '#c8f0dc', teal: '#1fb5a8', aqua: '#c9f1ee', lime: '#ccd537', sage: '#e8f0b4',
  ink: '#1d1a33', cream: '#f6f0e4', paper: '#fffaf0', brown: '#5a3520',
};
const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
function wedge(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return `M${cx} ${cy} L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`;
}
// A closed wavy loop (frosting, cookie edge, cheese), smoothed through points.
function wavy(cx: number, cy: number, r: number, amp: number, n: number, phase = 0, drips: number[] = []) {
  const N = n * 6; const pts: [number, number][] = [];
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2 + phase;
    let rad = r + amp * Math.sin(n * a);
    for (const d of drips) { const da = Math.atan2(Math.sin(a - d), Math.cos(a - d)); rad += 6 * Math.exp(-(da * da) / 0.02); }
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < N; k++) {
    const p0 = pts[(k - 1 + N) % N], p1 = pts[k], p2 = pts[(k + 1) % N], p3 = pts[(k + 2) % N];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + ' Z';
}
const RING = circ(50, 50, 44);
// Everything inside an icon stays inside the round edge.
let clipN = 0;
function Round({ children }: { children: ReactNode }) {
  const id = `round${++clipN}`;
  return (<>
    <clipPath id={id}><path d={RING} /></clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
    <path d={RING} fill="none" stroke={P.ink} strokeWidth={4.8} />
  </>);
}

// ---------- The 10 universal round icons ----------
export const ICONS: { id: string; name: string; art: () => ReactNode }[] = [
  { id: 'beach-ball', name: 'Beach ball', art: () => (<Round>
    {[P.pink, P.paper, P.sky, P.lemon, P.paper, P.kelly].map((c, k) => <Wax key={k} d={wedge(50, 50, 46, -90 + k * 60, -30 + k * 60)} color={c} hatch={c === P.paper ? 0 : 0.2} width={3} />)}
    <Wax d={circ(50, 50, 9)} color={P.paper} edge={P.ink} hatch={0} width={3.4} />
    <Shine d="M20 36 C22 28 28 21 36 17" />
  </Round>) },
  { id: 'donut', name: 'Pink frosted donut', art: () => (<>
    <Wax d={`${RING} ${circ(50, 50, 11)}`} rule="evenodd" color={P.peach} edge={P.orange} hatch={0.5} />
    <Wax d={`${wavy(50, 50, 34, 2.4, 9, 0.3, [1.2, 2.6, 4.4])} ${circ(50, 50, 15)}`} rule="evenodd" color={P.pink} width={3.8} />
    {[[30, 34, -30, P.lemon], [64, 28, 20, P.sky], [72, 52, -60, P.paper], [62, 72, 40, P.kelly], [36, 70, -10, P.lemon], [24, 54, 70, P.lavender], [46, 26, 80, P.paper], [76, 38, -20, P.lemon], [48, 76, 10, P.sky]].map(([x, y, r, c], k) => (
      <g key={k} transform={`rotate(${r} ${x} ${y})`}><path d={rr(Number(x) - 4.5, Number(y) - 1.8, 9, 3.6, 1.8)} fill={c as string} stroke={P.ink} strokeWidth={1.4} /></g>
    ))}
    <Shine d="M24 30 C27 23 33 18 40 15" />
  </>) },
  { id: 'chicken', name: 'Chicken head', art: () => (<Round>
    <Wax d={RING} color={P.lemon} hatch={0.2} />
    <Wax d={wavy(50, 108, 34, 2, 10)} color={P.butter} edge={P.lemon} hatch={0} width={3.4} />
    <Wax d="M30 28 C26 14 36 6 42 14 C43 2 57 1 58 12 C64 3 76 10 71 24 C70 30 64 32 50 32 C38 32 31 31 30 28 Z" color={P.pink} width={3.8} />
    <path d={ell(38, 48, 6, 7)} fill={P.ink} /><path d={ell(62, 48, 6, 7)} fill={P.ink} />
    <path d={circ(40, 45.5, 2.2)} fill={P.paper} /><path d={circ(64, 45.5, 2.2)} fill={P.paper} />
    <path d={ell(27, 60, 6, 3.6)} fill={P.pink} /><path d={ell(73, 60, 6, 3.6)} fill={P.pink} />
    <Wax d="M50 74 C45 74 44 80 47 84 C49 87 51 87 53 84 C56 80 55 74 50 74 Z" color={P.pink} width={3.4} />
    <Wax d="M40 60 L50 53 L60 60 L50 68 Z" color={P.orange} width={3.6} />
    <Line d="M41 60 H59" color={P.ink} w={2.4} />
  </Round>) },
  { id: 'basketball', name: 'Basketball', art: () => (<Round>
    <Wax d={RING} color={P.orange} hatch={0.3} />
    <Line d="M50 4 V96 M4 50 H96" color={P.ink} w={3.4} />
    <Line d="M22 12 C36 30 36 70 22 88 M78 12 C64 30 64 70 78 88" color={P.ink} w={3.4} />
    <Shine d="M18 38 C20 30 25 23 32 18" />
  </Round>) },
  { id: 'pizza', name: 'Pepperoni pizza', art: () => (<Round>
    <Wax d={RING} color={P.orange} hatch={0.4} />
    <Wax d={wavy(50, 50, 36, 1.6, 11, 0.4)} color={P.lemon} edge={P.orange} hatch={0.3} width={3.6} />
    <Line d="M50 15 V85 M19.7 32.5 L80.3 67.5 M19.7 67.5 L80.3 32.5" color={P.ink} w={2.4} />
    {[[36, 30], [64, 30], [27, 52], [50, 50], [73, 50], [38, 72], [62, 72]].map(([x, y], k) => (
      <g key={k}><Wax d={circ(x, y, 7)} color={P.pink} width={3} hatch={0.2} /><path d={circ(x - 2, y - 1.5, 1.2)} fill={P.ink} /><path d={circ(x + 2.5, y + 2, 1.2)} fill={P.ink} /></g>
    ))}
    {[[44, 38], [57, 62], [30, 40], [70, 62], [50, 26], [48, 76]].map(([x, y], k) => <path key={k} d={ell(x, y, 2.4, 1.5)} fill={P.kelly} stroke={P.ink} strokeWidth={1} />)}
  </Round>) },
  { id: 'lemon', name: 'Lemon slice', art: () => (<Round>
    <Wax d={RING} color={P.lemon} hatch={0.3} />
    <Wax d={circ(50, 50, 37)} color={P.butter} edge={P.lemon} hatch={0} width={3} />
    {Array.from({ length: 8 }, (_, k) => {
      const a0 = -90 + k * 45 + 6, a1 = -90 + (k + 1) * 45 - 6, r = 30, cx = 50 + 5 * Math.cos(((a0 + a1) / 2) * Math.PI / 180), cy = 50 + 3.5 * Math.sin(((a0 + a1) / 2) * Math.PI / 180);
      return <Wax key={k} d={wedge(cx, cy, r, a0, a1)} color={P.lemon} edge={P.orange} hatch={0.3} width={2.6} />;
    })}
    {[[50, 30], [70, 50], [50, 70], [30, 50]].map(([x, y], k) => <path key={k} d={ell(x, y, 1.8, 3)} fill={P.paper} stroke={P.ink} strokeWidth={1} transform={`rotate(${k * 90} ${x} ${y})`} />)}
    <Shine d="M18 38 C20 30 25 23 32 18" />
  </Round>) },
  { id: 'bunny', name: 'Bunny face', art: () => (<Round>
    <Wax d={RING} color={P.lavender} hatch={0.2} />
    <Wax d="M26 -6 C18 8 22 28 32 34 C40 30 42 8 34 -6 Z" color={P.lavender} width={3.8} />
    <Wax d="M74 -6 C82 8 78 28 68 34 C60 30 58 8 66 -6 Z" color={P.lavender} width={3.8} />
    <Wax d="M28 4 C25 14 27 24 32 28 C36 24 37 12 33 4 Z" color={P.pink} width={2.6} hatch={0} />
    <Wax d="M72 4 C75 14 73 24 68 28 C64 24 63 12 67 4 Z" color={P.pink} width={2.6} hatch={0} />
    <Wax d={ell(50, 70, 20, 15)} color={P.paper} edge={P.lavender} hatch={0} width={3.2} />
    <path d={ell(37, 52, 5.5, 6.5)} fill={P.ink} /><path d={ell(63, 52, 5.5, 6.5)} fill={P.ink} />
    <path d={circ(39, 49.5, 2)} fill={P.paper} /><path d={circ(65, 49.5, 2)} fill={P.paper} />
    <path d={ell(25, 62, 5.5, 3.4)} fill={P.pink} /><path d={ell(75, 62, 5.5, 3.4)} fill={P.pink} />
    <Wax d="M45 61 H55 C55 65 52 67 50 67 C48 67 45 65 45 61 Z" color={P.pink} width={2.6} hatch={0} />
    <Line d="M50 67 V71 M42 71 C45 75 50 74 50 71 C50 74 55 75 58 71" color={P.ink} w={2.6} />
    <Wax d={rr(46, 73.5, 8, 7, 1.5)} color={P.paper} width={2.2} hatch={0} />
    <Line d="M47 75 V80" color={P.paper} w={0.1} />
    <Line d="M30 70 L14 68 M30 74 L15 78 M70 70 L86 68 M70 74 L85 78" color={P.ink} w={1.8} />
  </Round>) },
  { id: 'cookie', name: 'Chocolate chip cookie', art: () => (<>
    <Wax d={wavy(50, 50, 43, 1.6, 9, 0.2)} color={P.peach} edge={P.orange} hatch={0.6} />
    {[[30, 30, 6], [62, 24, 5], [74, 46, 6], [50, 46, 5.5], [28, 58, 5], [56, 70, 6], [74, 72, 4.5], [38, 80, 4.5], [44, 22, 3.5]].map(([x, y, r], k) => (
      <Wax key={k} d={wavy(x, y, r, 0.9, 3, k)} color={P.brown} edge={P.ink} hatch={0} width={2.2} />
    ))}
    {[[40, 36], [62, 56], [36, 68], [68, 36], [52, 86]].map(([x, y], k) => <path key={k} d={ell(x, y, 3.4, 2)} fill={P.orange} />)}
    <Shine d="M18 40 C20 31 25 24 32 19" />
  </>) },
  { id: 'dumpling', name: 'Gold squishy dumpling', art: () => (<Round>
    <Wax d={RING} color={P.butter} hatch={0} />
    <Wax d="M4 66 H96 V100 H4 Z" color={P.peach} edge={P.orange} hatch={0.6} />
    <Line d="M4 77 H96 M4 87 H96" color={P.orange} w={2.4} />
    <Line d="M14 66 V100 M32 66 V100 M50 77 V87 M68 66 V100 M86 66 V100" color={P.orange} w={2} o={0.7} />
    <Wax d="M10 70 C6 54 16 34 34 26 C40 22 44 16 50 12 C56 16 60 22 66 26 C84 34 94 54 90 70 C78 76 22 76 10 70 Z" color={P.lemon} hatch={0.2} />
    <Line d="M50 13 C48 20 44 24 38 28 M50 13 C50 20 50 24 50 28 M50 13 C52 20 56 24 62 28 M50 13 C45 18 36 22 28 30 M50 13 C55 18 64 22 72 30" color={P.ink} w={2.4} />
    <path d={circ(50, 13, 3.4)} fill={P.lemon} stroke={P.ink} strokeWidth={2.4} />
    <Line d="M33 47 C36 43 40 43 43 47 M57 47 C60 43 64 43 67 47" color={P.ink} w={3} />
    <Wax d="M43 52 H57 C57 59 53 62 50 62 C47 62 43 59 43 52 Z" color={P.ink} edge={P.ink} hatch={0} width={2.4} />
    <path d="M46 58 C48 56 52 56 54 58 C53 60.5 47 60.5 46 58 Z" fill={P.pink} />
    <path d={ell(28, 55, 6, 3.6)} fill={P.orange} /><path d={ell(72, 55, 6, 3.6)} fill={P.orange} />
    {[[24, 42], [76, 42], [40, 34], [62, 36], [18, 60], [84, 60], [36, 66], [66, 66]].map(([x, y], k) => (
      <path key={k} d={`M${x} ${y - 3} C${x + 0.5} ${y - 0.5} ${x + 0.5} ${y - 0.5} ${x + 3} ${y} C${x + 0.5} ${y + 0.5} ${x + 0.5} ${y + 0.5} ${x} ${y + 3} C${x - 0.5} ${y + 0.5} ${x - 0.5} ${y + 0.5} ${x - 3} ${y} C${x - 0.5} ${y - 0.5} ${x - 0.5} ${y - 0.5} ${x} ${y - 3} Z`} fill={P.paper} />
    ))}
    <Shine d="M20 50 C22 42 26 36 32 32" />
  </Round>) },
  { id: 'smiley', name: 'Yellow smiley face', art: () => (<Round>
    <Wax d={RING} color={P.lemon} hatch={0.2} />
    <path d={ell(37, 40, 5, 8)} fill={P.ink} /><path d={ell(63, 40, 5, 8)} fill={P.ink} />
    <Line d="M26 58 C34 76 66 76 74 58" color={P.ink} w={5} />
    <Line d="M23 55 C24 58 26 59 28 58 M77 55 C76 58 74 59 72 58" color={P.ink} w={3} />
    <Shine d="M18 38 C20 30 25 23 32 18" />
  </Round>) },
];

// ---------- Two new kit power-ups Game Show needs ----------
const NEW_POWERS: Record<string, () => ReactNode> = {
  // Treasure Jar: a glass jar of gold coins (today it borrows the Prize Chest art).
  jar: () => (<>
    <Wax d="M24 30 C16 36 14 48 14 62 C14 82 26 92 50 92 C74 92 86 82 86 62 C86 48 84 36 76 30 Z" color={P.crystal} edge={P.sky} hatch={0.15} />
    {[[32, 80], [50, 82], [68, 80], [40, 68], [60, 68], [50, 56], [30, 62], [70, 62]].map(([x, y], k) => (
      <g key={k}><Wax d={ell(x, y, 10, 6)} color={P.lemon} width={3} hatch={0.2} /><Line d={`M${x - 4} ${y} H${x + 4}`} color={P.orange} w={2.2} /></g>
    ))}
    <Wax d={rr(20, 18, 60, 14, 6)} color={P.orange} />
    <Line d="M32 22 V28 M44 22 V28 M56 22 V28 M68 22 V28" color={P.ink} w={2.4} />
  </>),
  // Gems for All (owner, 2026-12-05): "just three gems with one center focus gem
  // and two smaller, slightly tilted behind it". No shine line.
  gems: () => {
    const gem = (cx: number, top: number, w: number, h: number, c: string, rot: number) => {
      const y1 = top + h * 0.3, l = cx - w / 2, r = cx + w / 2, b = top + h;
      return (
        <g transform={`rotate(${rot} ${cx} ${top + h / 2})`}>
          <Wax d={`M${l} ${y1} L${l + w * 0.24} ${top} H${r - w * 0.24} L${r} ${y1} L${cx} ${b} Z`} color={c} width={4.4} />
          <Line d={`M${l} ${y1} H${r} M${l + w * 0.24} ${top} L${cx - w * 0.17} ${y1} L${cx} ${top} L${cx + w * 0.17} ${y1} L${r - w * 0.24} ${top} M${cx - w * 0.17} ${y1} L${cx} ${b} L${cx + w * 0.17} ${y1}`} color={P.ink} w={2.4} />
        </g>
      );
    };
    return (<>
      {gem(22, 8, 34, 46, P.sky, -18)}
      {gem(78, 8, 34, 46, P.kelly, 18)}
      {gem(50, 30, 46, 62, P.pink, 0)}
    </>);
  },
};
const GS_POWERS: { name: string; job: string; art: ReactNode; note?: string }[] = [
  { name: 'Double Star', job: 'Doubles your points', art: <CrayonPowerUp id="double-points" size={150} /> },
  { name: 'Prize Chest', job: '+100 points', art: <CrayonPowerUp id="treasure-chest" size={150} /> },
  { name: 'Treasure Jar', job: '+200 points', art: <Shell size={150} seed={83}>{NEW_POWERS.jar()}</Shell>, note: 'NEW' },
  { name: 'Spin Wheel', job: 'Mystery points', art: <CrayonPowerUp id="spin-wheel" size={150} /> },
  { name: 'Roll Again', job: 'Another turn', art: <CrayonPowerUp id="double-dice" size={150} /> },
  { name: 'Gems for All', job: 'Points for everyone', art: <Shell size={150} seed={89}>{NEW_POWERS.gems()}</Shell>, note: 'NEW' },
];

// ---------- Big pieces: drawn on a 1280 x 720 page with the same ink and wobble ----------
function BigFilter({ id, seed }: { id: string; seed: number }) {
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x="-40" y="-40" width="1360" height="800">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed={seed} result="w" />
      <feDisplacementMap in="SourceGraphic" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}
const S = (d: string, fill: string, w = 7) => <path d={d} fill={fill} stroke={P.ink} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;
const L = (d: string, c = P.ink, w = 5) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;
function sparkle(x: number, y: number, s: number, c: string) {
  return <path d={`M${x} ${y - s} C${x + s * 0.1} ${y - s * 0.3} ${x + s * 0.3} ${y - s * 0.1} ${x + s} ${y} C${x + s * 0.3} ${y + s * 0.1} ${x + s * 0.1} ${y + s * 0.3} ${x} ${y + s} C${x - s * 0.1} ${y + s * 0.3} ${x - s * 0.3} ${y + s * 0.1} ${x - s} ${y} C${x - s * 0.3} ${y - s * 0.1} ${x - s * 0.1} ${y - s * 0.3} ${x} ${y - s} Z`} fill={c} stroke={P.ink} strokeWidth={3.5} strokeLinejoin="round" />;
}
function star5(cx: number, cy: number, o: number, c: string, rot = 0) {
  let d = ''; for (let k = 0; k < 10; k++) { const r = k % 2 ? o * 0.48 : o; const a = ((-90 + rot + k * 36) * Math.PI) / 180; d += `${k ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)} `; }
  return S(d + 'Z', c, 3.5);
}
const dot = (x: number, y: number, r: number, c: string) => S(circ(x, y, r), c, 3);

// The studio: Grape back wall, lavender beams, pink curtains, scalloped valance,
// lemon stage with orange boards, a bulb marquee frame round the board zone.
export function StudioBackground() {
  const valance = (() => { let d = 'M-10 -10 H1290 V70'; for (let x = 1290; x > -10; x -= 80) d += ` Q${x - 40} 118 ${x - 80} 70`; return d + ' Z'; })();
  const bulbs: [number, number][] = [];
  for (let x = 40; x <= 950; x += 48) { bulbs.push([x, 108]); bulbs.push([x, 684]); }
  for (let y = 156; y <= 640; y += 48) { bulbs.push([40, y]); bulbs.push([950, y]); }
  return (
    <svg viewBox="0 0 1280 720" width="100%" style={{ display: 'block' }}>
      <defs><BigFilter id="bgw" seed={9} /></defs>
      <g filter="url(#bgw)">
        <rect x="-20" y="-20" width="1320" height="760" fill={P.grape} />
        {/* Soft beams */}
        <path d="M300 0 L120 600 H470 Z" fill={P.purple} opacity={1} />
        <path d="M980 0 L800 600 H1150 Z" fill={P.purple} />
        {/* Doodle confetti on the back wall */}
        {sparkle(1010, 200, 22, P.lemon)}{sparkle(1170, 360, 16, P.paper)}{star5(1060, 470, 20, P.pink, 10)}
        {dot(1130, 250, 8, P.sky)}{dot(985, 420, 6, P.paper)}{sparkle(1220, 170, 12, P.butter)}
        {L('M1105 540 C1115 525 1125 525 1130 538 C1135 552 1145 552 1152 536', P.ink, 5)}
        {/* Stage floor */}
        {S('M-20 600 H1300 V740 H-20 Z', P.lemon)}
        {L('M-20 640 H1300 M-20 690 H1300', P.orange, 5)}
        {L('M120 600 V640 M330 640 V690 M540 600 V640 M760 640 V690 M980 600 V640 M1180 640 V690 M230 690 V740 M650 690 V740 M1080 690 V740', P.orange, 5)}
        {S('M-20 600 H1300 V614 H-20 Z', P.orange, 6)}
        {/* Curtains */}
        {S('M-20 60 H90 C80 220 110 420 150 560 C160 590 120 610 90 600 C60 640 20 640 -20 620 Z', P.pink)}
        {L('M20 90 C14 260 30 440 40 600 M58 90 C56 260 80 420 100 590', P.ink, 4)}
        {S('M1300 60 H1190 C1200 220 1170 420 1130 560 C1120 590 1160 610 1190 600 C1220 640 1260 640 1300 620 Z', P.pink)}
        {L('M1260 90 C1266 260 1250 440 1240 600 M1222 90 C1224 260 1200 420 1180 590', P.ink, 4)}
        {S(rr(104, 520, 54, 24, 12), P.lemon, 5)}{S(rr(1122, 520, 54, 24, 12), P.lemon, 5)}
        {/* Valance */}
        {S(valance, P.pink)}
        {L('M-10 30 H1290', P.lemon, 10)}
        {Array.from({ length: 17 }, (_, k) => <g key={k}>{S(circ(k * 80 + 30, 104, 9), P.lemon, 4)}</g>)}
        {/* Marquee round the board zone */}
        {S(rr(28, 96, 934, 600, 28), 'none', 8)}
        {bulbs.map(([x, y], k) => <g key={k}>{S(circ(x, y, 9), k % 2 ? P.paper : P.lemon, 3.5)}</g>)}
      </g>
    </svg>
  );
}

// The card back: pattern only (Butter with lemon dots and paper sparkles), numbers sit on it.
export function CardBack({ w = 300, num }: { w?: number; num?: string }) {
  const dots: ReactNode[] = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
    const x = 18 + c * 34 + (r % 2 ? 17 : 0), y = 18 + r * 38;
    dots.push((r + c) % 3 === 0 ? <g key={`${r}${c}`}>{sparkle(x, y, 7, P.paper)}</g> : <circle key={`${r}${c}`} cx={x} cy={y} r={5} fill={P.lemon} />);
  }
  return (
    <svg viewBox="0 0 300 220" width={w} style={{ display: 'block', overflow: 'visible' }}>
      <defs><BigFilter id={`cb${w}${num}`} seed={21} /><clipPath id={`cc${w}${num}`}><path d={rr(6, 6, 288, 208, 26)} /></clipPath></defs>
      <g filter={`url(#cb${w}${num})`}>
        <path d={rr(6, 6, 288, 208, 26)} fill={P.butter} />
        <g clipPath={`url(#cc${w}${num})`}>{dots}</g>
        <path d={rr(6, 6, 288, 208, 26)} fill="none" stroke={P.ink} strokeWidth={8} />
        {num && <text x="150" y="140" textAnchor="middle" fontFamily="Grow Year" fontSize="84" fill={P.ink} stroke={P.paper} strokeWidth="10" paintOrder="stroke">{num}</text>}
      </g>
    </svg>
  );
}

// The question background: Lavender, a calm middle, doodle confetti round the edges.
export function QuestionBackground() {
  const marks: [DoodleKind, number, number, number, string, number][] = [
    ['sparkle', 70, 70, 40, P.lemon, 0], ['star', 190, 120, 30, P.pink, 12], ['dot', 120, 200, 18, P.sky, 0], ['heart', 60, 330, 30, P.pink, -12],
    ['squiggle', 140, 470, 44, P.ink, 0], ['sparkle', 80, 600, 30, P.paper, 0], ['star', 210, 650, 34, P.lemon, -10], ['dot', 330, 680, 14, P.kelly, 0],
    ['sparkle', 1200, 80, 42, P.paper, 0], ['heart', 1080, 60, 26, P.lemon, 14], ['dot', 1210, 210, 16, P.pink, 0], ['star', 1190, 340, 34, P.sky, 8],
    ['squiggle', 1120, 470, 44, P.ink, 0], ['sparkle', 1210, 610, 36, P.lemon, 0], ['heart', 1060, 660, 28, P.sky, 10], ['dot', 940, 680, 14, P.orange, 0],
    ['star', 640, 40, 24, P.orange, 0], ['dot', 470, 50, 12, P.kelly, 0], ['sparkle', 820, 50, 22, P.pink, 0], ['dot', 640, 690, 12, P.pink, 0],
  ];
  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', background: P.lavender, overflow: 'hidden' }}>
      <svg viewBox="0 0 1280 720" width="100%" style={{ position: 'absolute', inset: 0 }}>
        <defs><BigFilter id="qbw" seed={33} /></defs>
        <g filter="url(#qbw)">
          <path d={wavy(110, 110, 130, 10, 5)} fill={P.periwinkle} /><path d={wavy(1190, 640, 150, 10, 5, 1)} fill={P.periwinkle} />
          <path d={wavy(1220, 120, 90, 8, 5, 2)} fill={P.blush} /><path d={wavy(80, 640, 90, 8, 5, 3)} fill={P.butter} />
        </g>
      </svg>
      {marks.map(([k, x, y, s, c, r], i) => <Doodle key={i} kind={k} color={c} size={s * 0.0625 * 16} style={{ position: 'absolute', left: `${(x / 1280) * 100}%`, top: `${(y / 720) * 100}%`, width: `${(s * 1.8 / 1280) * 100}%`, height: 'auto', transform: `translate(-50%,-50%) rotate(${r}deg)` }} />)}
    </div>
  );
}

// ---------- Sheets ----------
const css = `
@font-face { font-family: 'Grow Year'; src: url('../../../public/fonts/grow-year.woff2') format('woff2'); }
* { box-sizing: border-box; } .absolute { position: absolute; } .inset-0 { inset: 0; } .m-auto { margin: auto; } body { margin: 0; background: ${P.periwinkle}; font-family: 'Inclusive Sans', 'Segoe UI', system-ui, sans-serif; color: ${P.ink}; }
.sheet { width: 1600px; padding: 48px; }
h1 { font-family: 'Grow Year'; font-weight: 400; font-size: 64px; margin: 0 0 6px; }
h2 { font-size: 30px; margin: 40px 0 14px; }
p.sub { font-size: 20px; margin: 0 0 24px; max-width: 1200px; }
.panel { background: ${P.paper}; border: 3px solid ${P.ink}; border-radius: 28px; box-shadow: 0 6px 0 ${P.ink}; padding: 28px; }
.grid5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 22px; }
.grid6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 20px; }
.card { background: ${P.cream}; border: 3px solid ${P.ink}; border-radius: 24px; padding: 18px 10px 14px; text-align: center; position: relative; }
.card b { display: block; font-size: 22px; margin-top: 8px; } .card span { font-size: 17px; }
.blob { position: relative; width: 170px; height: 170px; margin: 0 auto; display: grid; place-items: center; }
.blob > svg:last-child { position: relative; }
.new { position: absolute; top: 10px; right: 10px; background: ${P.lemon}; border: 2px solid ${P.ink}; border-radius: 999px; font-weight: 700; font-size: 14px; padding: 2px 10px; }
.row { display: flex; gap: 26px; align-items: center; flex-wrap: wrap; }
.tag { font-size: 16px; font-weight: 700; margin-top: 10px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.frame { border: 3px solid ${P.ink}; border-radius: 18px; overflow: hidden; position: relative; }
.zone { position: absolute; left: 4%; top: 17%; width: 69.1%; height: 76.3%; border: 4px dashed ${P.paper}; border-radius: 10px; display: grid; place-items: center; color: ${P.paper}; font-size: 26px; font-weight: 700; background: rgba(29,26,51,.35); }
.qcard { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 58%; background: ${P.paper}; border: 3px solid ${P.ink}; border-radius: 22px; box-shadow: 0 6px 0 ${P.ink}; padding: 22px; text-align: center; }
.qcard .q { font-size: 28px; font-weight: 700; margin-bottom: 16px; }
.ans { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .ans div { border: 3px solid ${P.ink}; border-radius: 16px; padding: 14px; font-size: 22px; font-weight: 700; }
.board { position: absolute; left: 5.6%; top: 19.5%; width: 66%; height: 72%; display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.6%; }
.score { position: absolute; right: 2.5%; top: 19%; width: 21%; background: ${P.paper}; border: 3px solid ${P.ink}; border-radius: 18px; box-shadow: 0 5px 0 ${P.ink}; padding: 12px; }
.score .t { display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 700; padding: 5px 0; } .score .t em { margin-left: auto; font-style: normal; font-family: 'Grow Year'; font-size: 24px; }
`;
function page(title: string, body: ReactNode) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title><style>${css}</style></head><body>${renderToStaticMarkup(<><GrainDefs />{body}</>)}</body></html>`;
}

export const iconsPage = page('Classic icons', (
  <div className="sheet">
    <h1>Classic round icons</h1>
    <p className="sub">Ten universal icons for every Classic theme that uses round pictures (Game Show team icons first). The whole circle is the picture, with a perfect circle edge, no background behind it. Colored-pencil texture in every fill, hand-drawn ink details, no shine marks.</p>
    <div className="panel">
      <div className="grid5">
        {ICONS2.map((ic, k) => (
          <div key={ic.id} style={{ textAlign: 'center' }}>
            <RoundIcon art={ic.art} size={200} seed={100 + k} />
            <div className="tag">{ic.name}</div>
          </div>
        ))}
      </div>
    </div>
    <h2>Small sizes (scoreboard 64px and 48px) next to three kit power-ups</h2>
    <div className="panel">
      <div className="row">{ICONS2.map((ic, k) => <RoundIcon key={ic.id} art={ic.art} size={64} seed={100 + k} />)}<span style={{ width: 30 }} /><CrayonPowerUp id="shield" size={64} /><CrayonPowerUp id="spin-wheel" size={64} /><CrayonPowerUp id="double-points" size={64} /></div>
      <div className="row" style={{ marginTop: 20 }}>{ICONS2.map((ic, k) => <RoundIcon key={ic.id} art={ic.art} size={48} seed={100 + k} />)}<span style={{ width: 62 }} /><CrayonPowerUp id="shield" size={48} /><CrayonPowerUp id="spin-wheel" size={48} /><CrayonPowerUp id="double-points" size={48} /></div>
    </div>
  </div>
));

export const gameShowPage = page('Classic Game Show', (
  <div className="sheet">
    <h1>Game Show: Classic theme pieces</h1>
    <p className="sub">Every piece the Theme Builder asks for, drawn in the power-up style: Background, Card back (pattern only), Team 1 to 10 icons, Question background and the six power-ups.</p>

    <h2>1. Background (1280 x 720)</h2>
    <div className="two">
      <div><div className="frame"><StudioBackground /></div><div className="tag">The piece as drawn</div></div>
      <div><div className="frame"><StudioBackground /><div className="zone">Board goes here</div></div><div className="tag">With the board zone the game covers</div></div>
    </div>

    <h2>2. Card back (300 x 220, pattern only)</h2>
    <div className="panel"><div className="row"><CardBack w={300} /><CardBack w={300} num="200" /><CardBack w={150} num="50" /><span style={{ fontSize: 19, maxWidth: 420 }}>Left: the piece. Middle and right: with a point number on it, at full and half size, so the numbers stay easy to read.</span></div></div>

    <h2>3. Team 1 to 10 icons (256 x 256)</h2>
    <div className="panel"><div className="grid5">{ICONS2.map((ic, k) => <div key={ic.id} style={{ textAlign: 'center' }}><RoundIcon art={ic.art} size={130} seed={100 + k} /><div className="tag">Team {k + 1}: {ic.name}</div></div>)}</div></div>

    <h2>4. Question background (1280 x 720)</h2>
    <div className="two">
      <div><div className="frame"><QuestionBackground /></div><div className="tag">The piece as drawn</div></div>
      <div><div className="frame"><QuestionBackground /><div className="qcard"><div className="q">Which word rhymes with cat?</div><div className="ans"><div style={{ background: P.blush }}>hat</div><div style={{ background: P.crystal }}>cup</div><div style={{ background: P.butter }}>dog</div><div style={{ background: P.mint }}>sun</div></div></div></div><div className="tag">With the question card over it</div></div>
    </div>

    <h2>5. Power-ups (256 x 256)</h2>
    <div className="grid6">
      {GS_POWERS.map((p, k) => (
        <div className="card" key={p.name}>
          {p.note && <span className="new">{p.note}</span>}
          <div className="blob"><BlobPatch color={[P.butter, P.peach, P.crystal, P.butter, P.lavender, P.blush][k]} variant={k} size={160} />{p.art}</div>
          <b>{p.name}</b><span>{p.job}</span>
        </div>
      ))}
    </div>

    <h2>6. All together (laptop, 1280 x 720)</h2>
    <div className="frame" style={{ width: 1280 }}>
      <StudioBackground />
      <div className="board">
        {Array.from({ length: 12 }, (_, k) => <div key={k} style={{ display: 'grid', placeItems: 'center' }}>{k === 5 ? <div style={{ width: '100%', display: 'grid', placeItems: 'center', background: P.paper, border: `5px solid ${P.ink}`, borderRadius: 22, aspectRatio: '300/220' }}><CrayonPowerUp id="treasure-chest" size={90} /></div> : <CardBack w={190} num={String([10, 20, 30, 50][k % 4] * (1 + Math.floor(k / 4)))} />}</div>)}
      </div>
      <div className="score">
        {ICONS2.slice(0, 4).map((ic, k) => <div className="t" key={ic.id}><RoundIcon art={ic.art} size={46} seed={100 + k} />Team {k + 1}<em>{[120, 90, 60, 40][k]}</em></div>)}
      </div>
    </div>
  </div>
));
