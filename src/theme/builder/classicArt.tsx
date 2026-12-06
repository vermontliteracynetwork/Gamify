import { shapePath } from './shapes';
import { Carrot, Hamburger, IceCream, Pizza, Smiley, Star, Trophy } from '@phosphor-icons/react';
import { CLASSIC_TEAM_ART } from '../../engine/TeamBadge';
import { TEAM_COLORS } from '../../engine/turns';
import { PICTURES } from '../../student/pictures';
import { classicTheme } from '../classic';
import type { ThemePieceSpec } from '../types';
import { isRound } from './template';
import { CLASSIC_ITEM_ART } from '../classicItems';
import { CrayonDieFace } from '../../games/castle-quest/park';
import { PATTERNS, windowpaneIn } from '../../brand/PatternProposal';
import { PP } from '../../brand/PaletteProposal';
import { CatArt, HoleArt, MouseArt, PoofArt, RoomArt } from '../../games/territory/art';

// The Classic look of one theme piece as plain SVG shapes, at the piece's own
// size. It is the example on the "Classic example" template pages and
// digital files, so designers see what each piece is and how it sits.
// Shapes and icons only, no text, so it turns into a PNG anywhere.
const INK = '#000000';
const ACCENT = '#fdfd94';
// Pieces that look round in the game, though they are drawn in a box.
export const ROUND_LOOK = /^(ball|peg|bobber|sun)$/;

export function ClassicPiece({ piece, gameId }: { piece: ThemePieceSpec; gameId: string }) {
  const { width: w, height: h, id } = piece;
  const m = Math.min(w, h);
  const line = Math.max(2, m * 0.03);
  const round = isRound(piece);
  const icon = (I: typeof Star, color: string, size = m * 0.6) => <I weight="fill" color={color} size={size} x={(w - size) / 2} y={(h - size) / 2} />;

  // Territory's Classic pieces are drawn by the game itself (teacher, 2026-11-24).
  if (gameId === 'territory' && ['background', 'entrance', 'poof'].concat(['defender', 'invader'].flatMap((k) => [1, 2, 3, 4, 5, 6].map((n) => `${k}-${n}`))).includes(id)) {
    const k = Number(id.split('-')[1]) - 1;
    return (
      <foreignObject width={w} height={h}>
        <div style={{ width: w, height: h, position: 'relative' }}>
          {id === 'background' ? <RoomArt className="absolute inset-0" /> : id === 'entrance' ? <HoleArt className="w-full h-full" /> : id === 'poof' ? <PoofArt className="w-full h-full" />
            : id.startsWith('defender') ? <CatArt look={k} className="w-full h-full" /> : <MouseArt look={k} className="w-full h-full" />}
        </div>
      </foreignObject>
    );
  }
  // Her own Classic art where the Classic theme has it (Art Director,
  // 2026-12-06: the guide showed yellow placeholder cards under her covers):
  // the same picture the game uses, shown on screen only, never handed out.
  const art = classicTheme(gameId).pieces?.[id]?.image;
  if (art) {
    const fill = id === 'background' || id === 'question-background';
    return (
      <g>
        {/* Board Game squares wear their automatic border, as in play (owner,
            2026-12-06), and the picture stays inside its rounded corners. */}
        {gameId === 'castle-quest' && !fill && <clipPath id={`sq-${id}`}><rect x={line / 2} y={line / 2} width={w - line} height={h - line} rx={m * 0.18} /></clipPath>}
        <image href={art} width={w} height={h} preserveAspectRatio={fill ? 'xMidYMid slice' : 'xMidYMid meet'} clipPath={gameId === 'castle-quest' && !fill ? `url(#sq-${id})` : undefined} />
        {gameId === 'castle-quest' && !fill && <rect x={line / 2} y={line / 2} width={w - line} height={h - line} rx={m * 0.18} fill="none" stroke={INK} strokeWidth={line * 1.6} />}
      </g>
    );
  }
  if (gameId === 'castle-quest' && id === 'dice') {
    return (
      <foreignObject width={w} height={h}>
        {/* The row sits low, clear of the Example badge (Art Director, 2026-12-06). */}
        <div style={{ width: w, height: h, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: h * 0.04, boxSizing: 'border-box' }}>
          {[1, 2, 3, 4, 5, 6].map((v) => <span key={v} style={{ width: m * 0.86, height: m * 0.86 }}><CrayonDieFace value={v} size="100%" /></span>)}
        </div>
      </foreignObject>
    );
  }
  // Classic backgrounds and boards drawn the way play draws them (Art Director, 2026-12-06).
  if (id === 'background' && (gameId === 'match-three' || gameId === 'four-in-a-row')) {
    // Four in a Row's squiggle at the size the cover and stage show it (45% of the width).
    const style = gameId === 'match-three' ? { backgroundColor: PP.blueCrystal, ...windowpaneIn(PP.blueCrystal, PP.lavender, false) } : { backgroundColor: '#f6f0e4', ...PATTERNS.find((x) => x.id === 'squiggle-pastel')!.make(false), backgroundSize: '45% auto', backgroundPosition: 'center' };
    return <foreignObject width={w} height={h}><div style={{ width: w, height: h, ...style }} /></foreignObject>;
  }
  if (id === 'background' && gameId === 'bowling') {
    return (
      <g>
        <rect width={w} height={h} fill="#ddd6ff" />
        <rect width={w} height={h * 0.3} fill="#f6f0e4" />
        {[[0.08, 0.08, '#1fb5a8'], [0.21, 0.18, '#f055a5'], [0.36, 0.07, '#ccd537'], [0.61, 0.1, '#6a45f0'], [0.76, 0.2, '#4ba3e8'], [0.91, 0.08, '#f055a5'], [0.5, 0.2, '#ff9b28']].map(([x, y, c], i) => (
          i % 2 ? <path key={i} d={`M${w * (x as number) - m * 0.02} ${h * (y as number) - m * 0.02} l${m * 0.04} ${m * 0.04} M${w * (x as number) + m * 0.02} ${h * (y as number) - m * 0.02} l${-m * 0.04} ${m * 0.04}`} stroke={c as string} strokeWidth={m * 0.016} strokeLinecap="round" />
            : <circle key={i} cx={w * (x as number)} cy={h * (y as number)} r={m * 0.02} fill={c as string} />
        ))}
        <rect y={h * 0.28} width={w} height={h * 0.04} fill="#fabe37" stroke={INK} strokeWidth={line} />
      </g>
    );
  }
  if ((id === 'piece-1' || id === 'piece-2') && gameId === 'four-in-a-row') {
    return <image href={CLASSIC_TEAM_ART[id === 'piece-1' ? 0 : 1]} x={(w - m) / 2} y={(h - m) / 2} width={m} height={m} />;
  }
  if (id === 'background') {
    const bg = classicTheme(gameId).colors.background;
    return (
      <g>
        <rect width={w} height={h} fill={bg} />
        {gameId === 'question-tracker' && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 397) % w} cy={(i * 211) % h} r={2 + (i % 3)} fill="#ffffff" opacity={0.8} />)}
      </g>
    );
  }
  if (id === 'board') {
    const fill = gameId === 'match-three' ? '#fffaf0' : piece.color ?? (gameId === 'four-in-a-row' ? '#a8d8f0' : '#ffffff');
    const cols = gameId === 'four-in-a-row' ? 7 : gameId === 'match-three' ? 5 : 0;
    const rows = gameId === 'four-in-a-row' ? 6 : 5;
    const pad = (gameId === 'match-three' ? line : 0) + m * 0.05, cw = (w - pad * 2) / (cols || 1), ch = (h - pad * 2) / rows;
    return (
      <g>
        <rect x={line / 2} y={line / 2} width={w - line} height={h - line} rx={m * 0.05} fill={fill} stroke={INK} strokeWidth={line} />
        {cols > 0 && Array.from({ length: cols * rows }, (_, i) => {
          const cx = pad + (i % cols) * cw + cw / 2, cy = pad + Math.floor(i / cols) * ch + ch / 2;
          return gameId === 'four-in-a-row'
            ? <circle key={i} cx={cx} cy={cy} r={Math.min(cw, ch) * 0.38} fill="#ffffff" stroke={INK} strokeWidth={line / 2} />
            // Match Three's lavender and blue checker, as in play.
            : <rect key={i} x={cx - cw / 2} y={cy - ch / 2} width={cw} height={ch} fill={(i % cols + Math.floor(i / cols)) % 2 ? '#bfdff3' : '#ddd6ff'} />;
        })}
      </g>
    );
  }
  // A Classic power-up page (id item-<art>), scaled from its 100 x 100 drawing.
  if (id.startsWith('item-') && CLASSIC_ITEM_ART[id.slice(5)]) {
    const Art = CLASSIC_ITEM_ART[id.slice(5)];
    const s = m / 100;
    return <g transform={`translate(${(w - m) / 2} ${(h - m) / 2}) scale(${s})`}><Art /></g>;
  }
  if (id.startsWith('team-')) {
    const k = Number(id.slice(5)) - 1;
    return <image href={CLASSIC_TEAM_ART[k % CLASSIC_TEAM_ART.length]} x={(w - m) / 2} y={(h - m) / 2} width={m} height={m} />;
  }
  // A Bowling ball: Classic rolls her player icons, as in play and on the cover.
  if (id.startsWith('ball-')) {
    const k = Number(id.slice(5)) - 1;
    if (CLASSIC_TEAM_ART.length) return <image href={CLASSIC_TEAM_ART[k % CLASSIC_TEAM_ART.length]} x={(w - m) / 2} y={(h - m) / 2} width={m} height={m} />;
    return (
      <g>
        <circle cx={w / 2} cy={h / 2} r={m / 2 - line} fill={TEAM_COLORS[k % TEAM_COLORS.length]} stroke={INK} strokeWidth={line} />
        {[[-0.14, -0.2, 0.07], [0.06, -0.26, 0.07], [-0.02, -0.04, 0.085]].map(([x, y, r], i) => <circle key={i} cx={w / 2 + x * m} cy={h / 2 + y * m} r={r * m} fill="#241c3d" />)}
      </g>
    );
  }
  if (id.startsWith('pic-')) {
    const p = PICTURES.find((x) => `pic-${x.id}` === id);
    return <g><circle cx={w / 2} cy={h / 2} r={m / 2 - line} fill={p?.color ?? ACCENT} stroke={INK} strokeWidth={line} />{p && icon(p.icon, INK, m * 0.55)}</g>;
  }
  if (id.startsWith('food-')) {
    const F = { 'food-pizza': Pizza, 'food-burger': Hamburger, 'food-icecream': IceCream, 'food-carrot': Carrot }[id] ?? Star;
    return <g><circle cx={w / 2} cy={h / 2} r={m / 2 - line} fill={piece.color ?? ACCENT} stroke={INK} strokeWidth={line} />{icon(F, '#241c3d', m * 0.6)}</g>;
  }
  if (id.startsWith('guest-')) {
    const k = Number(id.slice(6)) - 1;
    return (
      <g>
        <path d={`M${w * 0.12},${h} Q${w * 0.12},${h * 0.66} ${w / 2},${h * 0.66} Q${w * 0.88},${h * 0.66} ${w * 0.88},${h} Z`} fill={['#6aa9e9', '#c58ce8', '#5cc3a0'][k % 3]} stroke={INK} strokeWidth={line} />
        <circle cx={w / 2} cy={h * 0.38} r={w * 0.28} fill={['#f5d0b5', '#c68a5e', '#e0ac85'][k % 3]} stroke={INK} strokeWidth={line} />
        <circle cx={w * 0.41} cy={h * 0.36} r={w * 0.035} fill="#241c3d" /><circle cx={w * 0.59} cy={h * 0.36} r={w * 0.035} fill="#241c3d" />
        <path d={`M${w * 0.4},${h * 0.45} Q${w / 2},${h * 0.52} ${w * 0.6},${h * 0.45}`} fill="none" stroke="#241c3d" strokeWidth={line} strokeLinecap="round" />
      </g>
    );
  }
  if (id === 'mascot') return icon(Smiley, '#f6c544', m * 0.9);
  if (id === 'star') return icon(Star, piece.color ?? '#f6c544', m * 0.95);
  if (id === 'trophy') return icon(Trophy, piece.color ?? '#f6c544', m * 0.9);
  // Classic's question background is its own background color, flat (owner, 2026-12-04).
  if (id === 'question-background') return <rect width={w} height={h} fill={classicTheme(gameId).colors.background} />;
  if (id === 'lane') {
    return (
      <g>
        <rect width={w} height={h} fill={piece.color ?? '#e8c48f'} />
        {[0.2, 0.4, 0.6, 0.8].map((x) => <line key={x} x1={w * x} y1={0} x2={w * x} y2={h} stroke="#c99a5b" strokeWidth={line} />)}
      </g>
    );
  }
  if (id === 'pin') {
    return (
      <g>
        <path d={shapePath('pin', 0, 0, w, h)!} fill="#ffffff" stroke={INK} strokeWidth={line} />
        <rect x={w * 0.28} y={h * 0.22} width={w * 0.44} height={h * 0.05} fill="#e5635f" />
      </g>
    );
  }
  // Round things that are not round template pieces.
  if (ROUND_LOOK.test(id)) {
    const fill = piece.color ?? ({ ball: ACCENT, peg: '#ffffff', bobber: '#e5635f', sun: '#ffd84d' } as Record<string, string>)[id] ?? ACCENT;
    return (
      <g>
        {id === 'sun' && Array.from({ length: 8 }, (_, k) => <line key={k} x1={w / 2} y1={h / 2} x2={w / 2 + Math.cos(k * Math.PI / 4) * m * 0.48} y2={h / 2 + Math.sin(k * Math.PI / 4) * m * 0.48} stroke="#f6a623" strokeWidth={line * 1.6} strokeLinecap="round" />)}
        <circle cx={w / 2} cy={h / 2} r={id === 'sun' ? m * 0.32 : m / 2 - line} fill={fill} stroke={INK} strokeWidth={line} />
        {id === 'bobber' && <path d={`M${w / 2 - m * 0.46} ${h / 2} H${w / 2 + m * 0.46}`} stroke={INK} strokeWidth={line} />}
        {id === 'bobber' && <path d={`M${w / 2 - m * 0.45} ${h / 2} A${m * 0.45} ${m * 0.45} 0 0 0 ${w / 2 + m * 0.45} ${h / 2} Z`} fill="#ffffff" stroke={INK} strokeWidth={line} />}
      </g>
    );
  }
  if (id === 'cloud') {
    return <path d={`M${w * 0.2} ${h * 0.82} Q${w * 0.02} ${h * 0.8} ${w * 0.06} ${h * 0.58} Q${w * 0.1} ${h * 0.38} ${w * 0.3} ${h * 0.42} Q${w * 0.36} ${h * 0.1} ${w * 0.58} ${h * 0.16} Q${w * 0.78} ${h * 0.2} ${w * 0.78} ${h * 0.42} Q${w * 0.98} ${h * 0.42} ${w * 0.96} ${h * 0.64} Q${w * 0.94} ${h * 0.82} ${w * 0.78} ${h * 0.82} Z`} fill="#ffffff" stroke={INK} strokeWidth={line} strokeLinejoin="round" />;
  }
  if (id === 'bucket' || id === 'bucket-big') {
    return (
      <g>
        <path d={`M${w * 0.08} ${h * 0.12} H${w * 0.92} L${w * 0.82} ${h * 0.92} H${w * 0.18} Z`} fill={piece.color ?? (id === 'bucket-big' ? '#ed9d75' : '#ffffff')} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
        <path d={`M${w * 0.08} ${h * 0.12} H${w * 0.92}`} stroke={INK} strokeWidth={line * 2} />
      </g>
    );
  }
  if (id === 'rod') return <g><path d={`M${w * 0.15} ${h * 0.95} L${w * 0.75} ${h * 0.05}`} stroke="#9c6b45" strokeWidth={m * 0.08} strokeLinecap="round" /><path d={`M${w * 0.75} ${h * 0.05} Q${w * 0.95} ${h * 0.4} ${w * 0.85} ${h * 0.95}`} fill="none" stroke={INK} strokeWidth={line / 2} /></g>;
  // Cast and Catch's boat (teacher, 2026-10-31): a wooden hull facing right.
  if (id === 'dock') return <g><path d={`M${w * 0.03} ${h * 0.3} L${w * 0.97} ${h * 0.3} Q${w * 0.93} ${h * 0.75} ${w * 0.75} ${h * 0.93} L${w * 0.2} ${h * 0.93} Q${w * 0.07} ${h * 0.75} ${w * 0.03} ${h * 0.3} Z`} fill="#a0683a" stroke={INK} strokeWidth={line} strokeLinejoin="round" /><path d={`M${w * 0.06} ${h * 0.52} L${w * 0.94} ${h * 0.52} M${w * 0.1} ${h * 0.72} L${w * 0.9} ${h * 0.72}`} stroke={INK} strokeOpacity={0.35} strokeWidth={line} /></g>;
  if (id === 'barn') {
    return (
      <g>
        <path d={`M${w * 0.1} ${h * 0.42} L${w / 2} ${h * 0.1} L${w * 0.9} ${h * 0.42} V${h * 0.95} H${w * 0.1} Z`} fill="#e5635f" stroke={INK} strokeWidth={line} strokeLinejoin="round" />
        <rect x={w * 0.34} y={h * 0.56} width={w * 0.32} height={h * 0.39} fill="#fbfcf8" stroke={INK} strokeWidth={line} />
        <path d={`M${w * 0.34} ${h * 0.56} L${w * 0.66} ${h * 0.95} M${w * 0.66} ${h * 0.56} L${w * 0.34} ${h * 0.95}`} stroke="#e5635f" strokeWidth={line} />
      </g>
    );
  }
  if (id === 'sprout' || id.startsWith('crop-')) {
    const top = ({ 'crop-corn': '#f6c544', 'crop-pumpkin': '#f39a6b', 'crop-sunflower': '#ffd84d', 'crop-tomato': '#e5635f' } as Record<string, string>)[id];
    return (
      <g>
        <path d={`M${w / 2} ${h * 0.95} V${h * 0.4}`} stroke="#2f7d32" strokeWidth={line * 1.5} strokeLinecap="round" />
        <path d={`M${w / 2} ${h * 0.7} Q${w * 0.2} ${h * 0.6} ${w * 0.18} ${h * 0.42} Q${w * 0.4} ${h * 0.5} ${w / 2} ${h * 0.7} Z M${w / 2} ${h * 0.6} Q${w * 0.8} ${h * 0.5} ${w * 0.82} ${h * 0.32} Q${w * 0.6} ${h * 0.4} ${w / 2} ${h * 0.6} Z`} fill="#7cc66a" stroke={INK} strokeWidth={line / 1.5} />
        {top && <circle cx={w / 2} cy={h * 0.3} r={m * 0.22} fill={top} stroke={INK} strokeWidth={line} />}
      </g>
    );
  }
  if (round) return <circle cx={w / 2} cy={h / 2} r={m / 2 - line} fill={piece.color ?? ACCENT} stroke={INK} strokeWidth={line} />;
  // Cards, squares, tiles and the rest: a rounded card in the Classic yellow.
  return (
    <g>
      <rect x={line / 2} y={line / 2} width={w - line} height={h - line} rx={m * 0.12} fill={piece.color ?? ACCENT} stroke={INK} strokeWidth={line} />
      {/* Game Show's card back as play draws it: pattern only, a dashed edge and a sparkle, never a symbol or number (owner, 2026-12-04: numbers sit on it). */}
      {id === 'card-back' && <>
        <rect x={m * 0.08} y={m * 0.08} width={w - m * 0.16} height={h - m * 0.16} rx={m * 0.08} fill="none" stroke="#ff9b28" strokeWidth={line * 0.7} strokeDasharray={`${line * 2} ${line * 1.4}`} />
        <path transform={`translate(${w / 2 - m * 0.2} ${h / 2 - m * 0.2}) scale(${(m * 0.4) / 24})`} d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z" fill="#fabe37" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      </>}
    </g>
  );
}
