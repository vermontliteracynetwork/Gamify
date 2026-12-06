import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { m3Board, m3Ground } from '../../games/match-three/classicLook';
import { ClassicPiece } from '../../games/match-three/pieces';
import { Flag, GearSix, Star } from '@phosphor-icons/react';
import { classicTheme } from '../classic';
import { backdropStyle, pieceColor, pieceFill, pieceImage, questionGroundStyle } from '../library';
import { PICTURES } from '../../student/pictures';
import PictureBadge from '../../student/PictureBadge';
import { PLAYER_ICONS, TeamBadge, TeamArt } from '../../engine/TeamBadge';
import { ScoreBack } from './previews/scores';
import { type GameTheme, type ThemeItem } from '../types';
import ItemArt from '../ItemArt';
import { PIN_OUTLINE } from './shapes';
import { GAMES } from '../../games/registry';
import { BoardArt, boardGround, Die2D, matPad, WOBBLE } from '../../games/castle-quest/boardArt';
import { ParkScene, PK } from '../../games/castle-quest/park';
import { layout, spaceKinds, startSpot, TRAIL_SPACES } from '../../games/castle-quest/board';
import { PIN_XY, toView } from '../../games/bowling/lane';
import { alley, AlleyDefs, C, CARPET, ClassicPin, FlatBall, INK, PinDeck, ZONES } from '../../games/bowling/alley';
import { themeItems } from '../items';

// Each game's own preview, one file per game in ./previews, named by game id
// (teacher, 2026-11-16: "ALWAYS show preview as the actual game template").
// A preview gets the theme with Classic art already filled into its blanks
// and draws the whole 4:3 frame.
const GAME_PREVIEWS = Object.fromEntries(Object.entries(import.meta.glob<{ default: (p: { theme: GameTheme }) => JSX.Element }>('./previews/*.tsx', { eager: true }))
  .map(([path, mod]) => [path.replace(/^.*\/(.*)\.tsx$/, '$1'), mod.default]));


// The views a game's preview can show (teacher, 2026-11-01: "tabs can be
// toggled through to see the different views where your items will be
// shown"), each a screen of the game where the theme's pieces appear.
// Games with board sizes show the board at every size (teacher, 2026-11-19):
// `size:<n>` is the Board Game's number of squares or Match Three's grid.
// `question` is the question screen: the question background with the
// question card over it, at real size, in every game (owner, 2026-12-04).
export type PreviewView = 'game' | 'pick' | 'powers' | 'question' | `size:${number}`;
const SIZE_VIEWS: Record<string, { n: number; label: string }[]> = {
  'castle-quest': Object.entries(TRAIL_SPACES).map(([k, n]) => ({ n, label: `${{ short: 'Short', medium: 'Medium', long: 'Long', xlong: 'Extra long' }[k as keyof typeof TRAIL_SPACES]}` })),
  'match-three': [6, 7, 8].map((n) => ({ n, label: `${n} by ${n} board` })),
};
export function previewViews(gameId: string, hasItems: boolean): { id: PreviewView; label: string }[] {
  const sizes = SIZE_VIEWS[gameId];
  const views: { id: PreviewView; label: string }[] = sizes ? sizes.map((z) => ({ id: `size:${z.n}` as PreviewView, label: z.label })) : [{ id: 'game', label: gameId === 'bowling' ? 'Lane' : 'Game' }];
  if (gameId === 'bowling') views.push({ id: 'pick', label: 'Pick a ball' });
  else if (gameId === 'game-show') views.push({ id: 'pick', label: 'Team icons' });
  if (hasItems) views.push({ id: 'powers', label: 'Power-ups' });
  views.push({ id: 'question', label: 'Question' });
  return views;
}

// A small live copy of the game screen wearing the theme being built.
// `corner` takes the Play pill's place (the Themes gallery puts its heart there).
// `bare` drops the title row (the game name and Play pill) so the preview is a
// picture of the game only, like a cover (owner, 2026-11-26: never a game-name
// label on the images); the Features page game pictures use it.
export default function ThemePreview({ theme: own, view = 'game', corner, bare }: { theme: GameTheme; gameName: string; view?: PreviewView; corner?: ReactNode; bare?: boolean }) {
  const theme = withClassicArt(own);
  const sky = theme.gameId === 'question-tracker' ? pieceImage(theme, 'background') : undefined;
  // Start menus wear the standard Gamify look, never a theme's (teacher, 2026-10-31).
  if (view === 'pick') return <PickView theme={theme} />;
  if (view === 'question') return <QuestionView theme={theme} />;
  // The Board Game's own board, squares, pieces and die (teacher, 2026-11-16).
  const size = view.startsWith('size:') ? Number(view.slice(5)) : undefined;
  if (theme.gameId === 'castle-quest' && (view === 'game' || size)) return <BoardGamePreview theme={theme} squares={size ?? TRAIL_SPACES.medium} />;
  // Games drawn where play puts them on a 1200 x 900 screen (owner, 2026-12-04:
  // previews at real relative size, background and board as play shows them).
  const Real = REAL[theme.gameId];
  if (Real && (view === 'game' || size)) return (
    <div className="relative rounded-panel border-bold border-border overflow-hidden aspect-[4/3]" role="img" aria-label={`Preview of ${theme.name || 'this theme'}`}><Real theme={theme} size={size} /></div>
  );
  const Own = view === 'game' ? GAME_PREVIEWS[theme.gameId] : undefined;
  if (Own) return <Own theme={theme} />;
  return (
    // Never the game name or a Play pill inside a preview (owner, 2026-12-04, every Theme Builder view).
    <div className={`rounded-panel border-bold border-border overflow-hidden aspect-[4/3] p-3 grid gap-2 ${bare || !corner ? 'grid-rows-1' : 'grid-rows-[auto_1fr]'}`} style={sky ? { background: `center / cover url("${sky}")` } : backdropStyle(theme, false)} aria-label={`Preview of ${theme.name || 'this theme'}`} role="img">
      {!bare && corner && <div className="flex items-center justify-end gap-2">{corner}</div>}
      <div className="min-h-0 min-w-0 flex items-center justify-center">{view === 'powers' ? <PowersView theme={theme} /> : board(theme)}</div>
    </div>
  );
}

// Each team's picture as the game shows it: Bowling's balls, else team icons
// (left empty, TeamBadge shows Classic's player icons).
const teamArt = (theme: GameTheme) => Array.from({ length: 10 }, (_, k) => theme.gameId === 'bowling'
  ? pieceImage(theme, `ball-${k + 1}`) ?? pieceImage(theme, `team-${k + 1}`)
  : pieceImage(theme, `team-${k + 1}`));

// The Teams page picker, where each team taps its picture (Bowling: its ball).
// Tap a ball to see it big on white in the preview; tap again to go back
// (teacher, 2026-11-02).
function PickView({ theme }: { theme: GameTheme }) {
  const art = teamArt(theme);
  const label = theme.gameId === 'bowling' ? 'Preview: each team picks its ball' : 'Preview: every team icon';
  // All ten team icons on white, as big as fits (owner, 2026-12-04: "just show
  // team icons in a format so all 10 are shown against the white background").
  return (
    <div className="relative rounded-panel border-bold border-border overflow-hidden aspect-[4/3] bg-white grid grid-cols-5 grid-rows-2 place-items-center gap-[4%] p-[6%] @container" role="group" aria-label={label}>
      <TeamArt.Provider value={art}>
        {Array.from({ length: 10 }, (_, k) => (
          <span key={k} className="w-full aspect-square grid place-items-center [&>*]:!w-full [&>*]:!h-full"><TeamBadge colorIndex={k} size={120} /></span>
        ))}
      </TeamArt.Provider>
    </div>
  );
}

// The question screen as every game shows it (owner, 2026-12-04): the
// question background fills the screen like every other upload, and the
// question card sits over it where play puts it on a 1200 x 900 screen
// (measured 2026-12-04), so the teacher sees what the card covers.
const Q_W = 1200, Q_H = 900;
const Q_ANSWERS: [string, string, string, string][] = [['A', '18', '#ddd6ff', '#6a45f0'], ['B', '17', '#bfdff3', '#4ba3e8'], ['C', '16', '#ffd3e6', '#f055a5'], ['D', '15', '#fff1b8', '#fabe37']];
function QuestionView({ theme }: { theme: GameTheme }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / Q_W);
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ground = questionGroundStyle(theme, false);
  return (
    <div ref={box} className="relative rounded-panel border-bold border-border overflow-hidden aspect-[4/3]" style={ground.style} role="img" aria-label={`Preview of the question background${theme.name ? ` in ${theme.name}` : ''}`}>
      {ground.frame && <img src={ground.frame} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" />}
      <div className="absolute left-0 top-0 origin-top-left pointer-events-none" style={{ width: Q_W, height: Q_H, transform: `scale(${scale})` }} aria-hidden="true">
        <div className="absolute bg-white grid grid-rows-[auto_1fr_auto] px-[26px] pt-[26px] pb-[80px]" style={{ left: 91, top: 171, width: 1018, height: 563, border: '3px solid #1d1a33', borderRadius: 26, boxShadow: '0 8px 0 #1d1a33' }}>
          <div className="flex items-center gap-3">
            <TeamBadge colorIndex={0} size={40} />
            <span className="font-bold text-[24px] flex-1">Team 1</span>
            {[Flag, GearSix].map((Icon, k) => <span key={k} className="w-[34px] h-[34px] rounded-full bg-white grid place-items-center" style={{ border: '2px solid #1d1a33', boxShadow: '0 3px 0 #1d1a33' }}><Icon size={18} /></span>)}
            <span className="h-[46px] px-5 rounded-full grid place-items-center font-bold text-[18px]" style={{ background: '#bfdff3', border: '2px solid #1d1a33', boxShadow: '0 3px 0 #1d1a33' }}>Listen</span>
          </div>
          <p className="self-center m-0 font-bold text-[42px]">8 + 8 =</p>
          <div className="grid grid-cols-2 gap-x-[16px] gap-y-[16px]">
            {Q_ANSWERS.map(([l, v, bg, dot]) => (
              <span key={l} className="h-[78px] flex items-center gap-4 px-4 rounded-[18px]" style={{ background: bg, border: '3px solid #1d1a33', boxShadow: '0 5px 0 #1d1a33' }}>
                <span className="w-[52px] h-[52px] rounded-full grid place-items-center font-display text-[28px]" style={{ background: dot, border: '3px solid #1d1a33' }}>{l}</span>
                <span className="font-bold text-[30px]">{v}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// The power-ups as they pop up in play: the theme's own, else Classic's,
// sized to fill the preview without spilling out of it.
function PowersView({ theme }: { theme: GameTheme }) {
  const items: ThemeItem[] = themeItems(GAMES.find((g) => g.id === theme.gameId)?.items, theme.items).slice(0, 8);
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 300, h: 200 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRoom({ w: el.clientWidth, h: el.clientHeight }));
    setRoom({ w: el.clientWidth, h: el.clientHeight });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const n = Math.max(1, items.length);
  let best = { cols: n, cell: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols), cell = Math.min((room.w - 8 * (cols - 1)) / cols, (room.h - 8 * (rows - 1)) / rows);
    if (cell > best.cell) best = { cols, cell };
  }
  const art = Math.max(16, Math.floor(best.cell * 0.62));
  return (
    <div ref={box} className="w-full h-full grid place-content-center gap-2" style={{ gridTemplateColumns: `repeat(${best.cols}, ${Math.floor(best.cell)}px)`, gridAutoRows: `${Math.floor(best.cell)}px` }}>
      {items.map((it) => (
        <span key={it.id} className="grid place-items-center content-center gap-0.5 rounded-input border-std border-border bg-surface overflow-hidden" style={{ boxShadow: '0 3px 0 #000' }} title={it.name}>
          <ItemArt item={it} size={art} still />
          {best.cell > 70 && <span className="text-[11px] leading-tight font-bold max-w-full px-1 truncate">{it.name}</span>}
        </span>
      ))}
    </div>
  );
}

// The Board Game exactly as play draws it, at its real relative size (owner,
// 2026-12-04): a 1200 x 900 screen scaled to the preview, the still park (or
// the theme's background) behind it, the board winding Start to Finish on the
// left with no mat, two round team
// pieces (every piece a circle, never a pawn), and on the right the team rows
// and the die where play puts them (measured 2026-12-04). Anything left empty
// shows Classic's own squares.
const kindsFor = (n: number) => { let x = 7; return spaceKinds(n, () => ((x = (x * 9301 + 49297) % 233280) / 233280)); };
const BG_W = 1200, BG_H = 900;
const BG_BOARD = { left: 9, top: 16, w: 950, h: 875 };
function BoardGamePreview({ theme, squares: PREVIEW_SQUARES }: { theme: GameTheme; squares: number }) {
  const PREVIEW_KINDS = useMemo(() => kindsFor(PREVIEW_SQUARES), [PREVIEW_SQUARES]);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / BG_W);
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The same fit as play: room round the squares for their edge and shadow.
  const L = useMemo(() => {
    const fitIn = (pad: number) => layout(PREVIEW_SQUARES, BG_BOARD.w - pad * 2, BG_BOARD.h - pad * 2 - 6);
    return fitIn(matPad(fitIn(22).size) + 10);
  }, [PREVIEW_SQUARES]);
  const ox = (BG_BOARD.w - L.cols * L.size) / 2, oy = (BG_BOARD.h - L.rows * L.size) / 2;
  const at = (i: number) => ({ x: ox + (L.cells[i].x + 0.5) * L.size, y: oy + (L.cells[i].y + 0.5) * L.size });
  const own = !!pieceImage(theme, 'background');
  const art = teamArt(theme);
  return (
    <div ref={box} className="relative rounded-panel border-bold border-border overflow-hidden aspect-[4/3]" style={own ? boardGround(theme) : { background: PK.sky }} role="img" aria-label={`Preview of ${theme.name || 'this theme'}`}>
      <div className="absolute left-0 top-0 origin-top-left pointer-events-none" style={{ width: BG_W, height: BG_H, transform: `scale(${scale})` }} aria-hidden="true">
        {!own && <ParkScene w={BG_W} h={BG_H} />}
        <TeamArt.Provider value={art}>
          <div className="absolute" style={{ left: BG_BOARD.left, top: BG_BOARD.top, width: BG_BOARD.w, height: BG_BOARD.h }}>
            <BoardArt L={L} ox={ox} oy={oy} n={PREVIEW_SQUARES} kinds={PREVIEW_KINDS} theme={theme} wobble={WOBBLE} still here={null} color="#fff" />
            {[0, 6].map((sq, k) => (
              // A piece at Start waits beside it, as in play (P237), so the arrow shows.
              <span key={k} className="absolute -translate-x-1/2 -translate-y-1/2" style={sq === 0 ? { left: at(0).x + startSpot(L, 1, 0).x * L.size, top: at(0).y + startSpot(L, 1, 0).y * L.size } : { left: at(sq).x, top: at(sq).y - L.size * 0.04 }}><TeamBadge colorIndex={k} size={L.size * (sq === 0 ? startSpot(L, 1, 0).size : 0.72)} /></span>
            ))}
          </div>
          {/* The scoreboard on its dark purple back, as in every preview (queue 214). */}
          <ScoreBack theme={theme} className="absolute" style={{ left: 957, top: 44, width: 237 }}>
            <ol className="list-none m-0 p-0 grid gap-[6px]">
              {[0, 1].map((k) => (
                <li key={k} className="flex items-center gap-2 px-2 py-[3px]" style={{ height: 42, borderRadius: 12, border: '2px solid #000', background: k === 0 ? 'var(--butter)' : 'var(--paper)', boxShadow: '0 3px 0 #000' }}>
                  <TeamBadge colorIndex={k} size={34} />
                  <span className="font-bold text-[16px] leading-none">Team {k + 1}</span>
                </li>
              ))}
            </ol>
          </ScoreBack>
        </TeamArt.Provider>
        <span className="absolute" style={{ left: 1019, top: 152 }}><Die2D value={5} size={113} rolling={false} theme={theme} /></span>
      </div>
    </div>
  );
}

// Bowling's alley exactly as play draws it on a 1200 x 900 screen (owner,
// 2026-12-04: previews at real relative size): the same alley sums, rails,
// lane, aim arrows, the five aim zones, the foul line, ten pins and the ball,
// with the team cards at the left where play puts them (measured 2026-12-04).
const BOWL_W = 1200, BOWL_H = 900;
const BOWL_BOARDS = [-0.84, -0.68, -0.52, -0.36, -0.2, -0.04, 0.12, 0.28, 0.44, 0.6, 0.76];
const BOWL_ZONE_D = [0.09, 0.19] as const;
function BowlingLane({ theme }: { theme: GameTheme }) {
  const W = BOWL_W, H = BOWL_H;
  // A draft that leaves the background, its color and the lane as Classic shows
  // Classic's alley (Art Director, 2026-12-06: the preview showed a flat lane).
  const classic = theme.id.endsWith(':classic') || (!pieceImage(theme, 'background') && !theme.pieces.lane?.color && !pieceImage(theme, 'lane') && theme.backdrop.kind === 'color' && theme.colors.background === classicTheme('bowling').colors.background);
  const bgArt = pieceImage(theme, 'background');
  const laneColor = pieceColor(theme, 'lane', C.peach), pinColor = pieceColor(theme, 'pin', C.paper), pinArt = pieceImage(theme, 'pin');
  const drawn = pieceImage(theme, 'ball-1') ?? pieceImage(theme, 'team-1') ?? pieceImage(theme, 'ball');
  const ballFill = pieceColor(theme, 'ball', '');
  const hN = Math.min(W * 0.235, H * 0.42);
  const A = alley(W, H, Math.round(H * 0.25), false);
  const hwTop = A.edgeAt(A.top), hwBot = A.edgeAt(H), gut = (hw: number) => hw * 0.24;
  const deckH = Math.max(24, Math.min(A.top - 70, hN * 0.5));
  const foulY = A.near + (H - A.near) * 0.5;
  const pins = PIN_XY.map(([x, y]) => toView(x, y)).sort((p, q) => q.d - p.d);
  const pinK = (d: number) => (A.HW(d) * 0.7) / 200;
  const r = A.ballR * A.S(0.02);
  return (
    <div className="absolute inset-0" style={bgArt ? pieceFill(theme, 'background', C.lavender) : classic ? { background: CARPET } : backdropStyle(theme, false)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 w-full h-full" aria-hidden="true">
        <defs>
          <clipPath id="pv-pin-shape"><path d={PIN_OUTLINE} /></clipPath>
          {classic && <AlleyDefs calm={false} />}
          {drawn && <pattern id="pv-ball-art" patternContentUnits="objectBoundingBox" width="1" height="1"><image href={drawn} width="1" height="1" preserveAspectRatio="xMidYMid slice" /></pattern>}
        </defs>
        {!bgArt && !classic && <rect x={0} y={0} width={W} height={A.top} fill={theme.colors.surface} />}
        {!bgArt && classic && <rect x={0} y={0} width={W} height={H} fill="url(#sb-carpet)" />}
        {!bgArt && classic && <PinDeck cx={A.cx} top={A.top} hw={hwTop + gut(hwTop)} h={deckH} />}
        {[-1, 1].map((sd) => <path key={sd} d={`M${A.cx + sd * hwTop} ${A.top} L${A.cx + sd * (hwTop + gut(hwTop))} ${A.top} L${A.cx + sd * (hwBot + gut(hwBot))} ${H + 4} L${A.cx + sd * hwBot} ${H + 4} Z`} fill={classic ? C.orange : C.lavender} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
        {classic && [-1, 1].map((sd) => <path key={sd} d={`M${A.cx + sd * (hwTop + gut(hwTop) * 0.5)} ${A.top} L${A.cx + sd * (hwBot + gut(hwBot) * 0.5)} ${H + 4}`} stroke="#ffc27a" strokeWidth={Math.max(4, gut(hwBot) * 0.28)} strokeLinecap="round" opacity={0.9} />)}
        <path d={`M${A.cx - hwTop} ${A.top} L${A.cx + hwTop} ${A.top} L${A.cx + hwBot} ${H + 4} L${A.cx - hwBot} ${H + 4} Z`} fill={classic ? 'url(#sb-wood)' : laneColor} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {BOWL_BOARDS.map((u) => <path key={u} d={`M${A.cx + u * hwTop} ${A.top} L${A.cx + u * hwBot} ${H}`} stroke={classic ? '#c98444' : C.orange} strokeWidth={classic ? 1.5 : 2} opacity={classic ? 0.45 : 0.55} />)}
        {classic && <path d={`M${A.cx - hwTop} ${A.top} L${A.cx + hwTop} ${A.top} L${A.cx + hwBot} ${H + 4} L${A.cx - hwBot} ${H + 4} Z`} fill="url(#sb-shine)" />}
        {[-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6].map((u) => { const d = 0.36 - Math.abs(u) * 0.12; const x = A.cx + u * A.HW(d), y = A.Y(d), s = A.HW(d) * 0.055; return <path key={u} d={`M${x} ${y - s * 1.6} L${x + s} ${y + s} L${x - s} ${y + s} Z`} fill={classic ? '#b5652a' : C.orange} stroke={INK} strokeWidth={2} strokeLinejoin="round" />; })}
        {ZONES.map((c, i) => {
          const u0 = -1 + i * 0.4, u1 = u0 + 0.4, [d0, d1] = BOWL_ZONE_D;
          return <polygon key={i} points={`${A.cx + u0 * A.HW(d0)},${A.Y(d0)} ${A.cx + u1 * A.HW(d0)},${A.Y(d0)} ${A.cx + u1 * A.HW(d1)},${A.Y(d1)} ${A.cx + u0 * A.HW(d1)},${A.Y(d1)}`} fill={c} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
        })}
        <path d={`M${A.cx - A.edgeAt(foulY)} ${foulY} H${A.cx + A.edgeAt(foulY)}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        {!bgArt && !classic && <rect x={0} y={A.top - Math.max(7, H * 0.016)} width={W} height={Math.max(10, H * 0.022)} fill={theme.colors.accent} stroke={INK} strokeWidth={3.5} />}
        {pins.map((p, i) => {
          const k = pinK(p.d);
          return (
            <g key={i} transform={`translate(${A.X(p.laneX, p.d)} ${A.Y(p.d)})`}>
              <ellipse cx={0} cy={0} rx={30 * k * 1.45} ry={8 * k * 1.45} fill={INK} opacity={0.22} />
              {pinArt
                ? <g transform={`scale(${(k * 200) / 11.3})`}><image href={pinArt} x={-1.8} y={-11} width={3.6} height={11.3} preserveAspectRatio="none" clipPath="url(#pv-pin-shape)" /></g>
                : <g transform={`scale(${k * 1.45} ${k})`}><ClassicPin fill={pinColor} k={k} /></g>}
            </g>
          );
        })}
        <g transform={`translate(${A.X(0, 0.02)} ${A.Y(0.02) - r})`}>
          <ellipse cx={0} cy={r * 0.92} rx={r * 0.9} ry={r * 0.22} fill={INK} opacity={0.25} />
          <g transform={`scale(${r / 50})`}>{drawn ? <circle r={47} fill="url(#pv-ball-art)" stroke={INK} strokeWidth={6} /> : ballFill ? <FlatBall color={ballFill} spin={0} /> : <image href={PLAYER_ICONS[0]} x={-50} y={-50} width={100} height={100} preserveAspectRatio="xMidYMid meet" />}</g>
        </g>
      </svg>
      {/* The team cards at the left, each with its ball. */}
      <ScoreBack theme={theme} className="absolute grid gap-[4px]" style={{ left: `${(13 / W) * 100}%`, top: `${(55 / H) * 100}%`, width: `${(188 / W) * 100}%` }}>
        {[0, 1].map((k) => {
          // Each team's ball: its drawn one, else its ball color, else Classic's player icon.
          const own = pieceImage(theme, `ball-${k + 1}`) ?? pieceImage(theme, `team-${k + 1}`) ?? pieceImage(theme, 'ball');
          return (
            <span key={k} className="flex items-center gap-[6%] rounded-[0.5rem] border-std border-border px-[5%] py-[4%]" style={{ background: k === 0 ? 'var(--butter)' : 'var(--paper)', boxShadow: '0 2px 0 #000' }}>
              <span className="w-[24%] aspect-square">
                {own ? <img src={own} alt="" className="w-full h-full rounded-full object-cover border-thin border-border" /> : ballFill ? <svg viewBox="-52 -52 104 104" className="w-full h-full"><FlatBall color={ballFill} spin={0} /></svg> : <img src={PLAYER_ICONS[k]} alt="" className="w-full h-full object-contain" />}
              </span>
              <span className="text-[0.5rem] font-bold leading-none whitespace-nowrap">Team {k + 1}</span>
            </span>
          );
        })}
      </ScoreBack>
    </div>
  );
}

// A share of the 1200 x 900 screen, for placing parts where play puts them.
const pctX = (px: number) => `${(px / 1200) * 100}%`, pctY = (px: number) => `${(px / 900) * 100}%`;

// Match Three as play draws it (measured at 1200 x 900, 2026-12-04): the
// cut-paper ground, the XP bar on top and the paper board with its checker,
// at the chosen board size.
// Where the three special pieces sit on an n x n preview board: spread out, one each.
const SPECIAL_AT = (n: number): Record<number, string> => ({ [1 * n + (n - 2)]: 'row', [Math.floor(n / 2) * n + 1]: 'burst', [(n - 2) * n + Math.floor((n - 1) / 2)]: 'rainbow' });
function MatchThreeReal({ theme, size }: { theme: GameTheme; size?: number }) {
  const n = size ?? 7;
  const classicBoard = !theme.pieces.board;
  // Her Classic pink gems and orange sparkle board where the draft leaves them empty (owner, 2026-12-06).
  const ground = pieceImage(theme, 'background') ? pieceFill(theme, 'background', theme.colors.background) : m3Ground();
  return (
    <div className="absolute inset-0" style={ground}>
      {/* The XP bar as play shows it at the start: 0 XP, an empty track, three stars (Art Director, 2026-12-06). */}
      <span className="absolute rounded-pill border-std border-border bg-white flex items-center gap-[4%] px-[3%]" style={{ left: pctX(387), top: pctY(53), width: pctX(416), height: pctY(47), boxShadow: '0 2px 0 #000' }}>
        <span className="font-display leading-none text-[0.6rem] whitespace-nowrap">0 XP</span>
        <span className="flex-1 h-[40%] rounded-pill border border-border bg-[var(--paper)]" />
        <span className="flex gap-[6%] text-[0.6rem] leading-none" aria-hidden="true">{'☆☆☆'}</span>
      </span>
      <div className="absolute p-[2.2%] rounded-[0.6rem] border-std border-border" style={{ left: pctX(240), top: pctY(110), width: pctX(722), height: pctY(722), ...(classicBoard ? m3Board('6rem') : pieceFill(theme, 'board', '#ffffff')), boxShadow: '0 3px 0 #000' }}>
        <div className="grid w-full h-full rounded-[0.4rem]" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${n}, minmax(0, 1fr))` }}>
          {Array.from({ length: n * n }, (_, i) => {
            const k = (i * 7 + Math.floor(i / n) * 3) % 6;
            // One of each special piece spread over the board, on the cream and gold ground play gives them (owner, 2026-12-06).
            const sp = SPECIAL_AT(n)[i];
            const own = sp ? pieceImage(theme, `special-${sp}`) ?? `/classic/match-three/special-${sp}.webp` : pieceImage(theme, `tile-${k}`);
            return <span key={i} className="relative p-[12%] min-w-0 min-h-0">{sp && <span aria-hidden="true" className="absolute inset-[3%] rounded-full" style={{ background: '#FFFAF0', border: '2px solid #1d1a33', boxShadow: 'inset 0 0 0 4px #FABE37' }} />}{own ? <img src={own} alt="" className="relative w-full h-full object-contain" /> : <ClassicPiece kind={k} className="w-full h-full" />}</span>;
          })}
        </div>
      </div>
    </div>
  );
}

// Four in a Row as play draws it (measured at 1200 x 900, 2026-12-04): the
// rack on its legs in the middle, a few pieces dropped, a player card each side.
const FR_SKY = '#4ba3e8';
function FourInARowReal({ theme }: { theme: GameTheme }) {
  const discs = theme.discs?.length && theme.discs.length >= 2 ? theme.discs.map((d) => d.image) : PLAYER_ICONS.slice(0, 2);
  const rackBase = theme.pieces.board?.color ?? FR_SKY;
  const shade = rackBase === FR_SKY ? '#1d1a33' : `color-mix(in srgb, ${rackBase} 62%, #1d1a33)`;
  const who = (i: number) => ([38, 31, 24, 39].includes(i) ? 1 : [37, 40, 32].includes(i) ? 2 : 0);
  return (
    <div className="absolute inset-0" style={backdropStyle(theme, false)}>
      {[0, 1].map((k) => (
        <ScoreBack key={k} theme={theme} className="absolute grid" style={{ left: pctX(k ? 1003 : 37), top: pctY(204), width: pctX(161), height: pctY(120) }}>
        <span className="grid justify-items-center content-center gap-[6%] rounded-[0.4rem] border-std border-border" style={{ background: k === 0 ? 'var(--butter)' : 'var(--paper)', boxShadow: '0 2px 0 #000' }}>
          <img src={discs[k]} alt="" className="w-[38%] aspect-square object-contain" />
          <span className="text-[0.55rem] leading-none" style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>Player {k + 1}</span>
        </span>
        </ScoreBack>
      ))}
      {[0, 1].map((side) => (
        <span key={side} className="absolute" style={{ left: pctX(side ? 883 : 278), top: pctY(780), width: pctX(39), height: pctY(62), background: shade, border: '2px solid #000', borderTop: 0, borderRadius: '0 0 6px 6px' }} />
      ))}
      <div className="absolute grid grid-cols-7 grid-rows-6 p-[2.9%] rounded-[0.9rem]" style={{ left: pctX(232), top: pctY(172), width: pctX(736), height: pctY(636), border: '3px solid #000', ...pieceFill(theme, 'board', FR_SKY), boxShadow: `0 4px 0 ${shade}` }}>
        {Array.from({ length: 42 }, (_, i) => (
          <span key={i} className="relative grid place-items-center min-w-0 min-h-0">
            <span className="rounded-full h-[78%] aspect-square" style={{ background: 'var(--paper)', border: '2px solid #000' }} />
            {who(i) > 0 && <img src={discs[who(i) - 1]} alt="" className="absolute h-[86%] aspect-square object-contain" />}
          </span>
        ))}
      </div>
    </div>
  );
}

const REAL: Record<string, (p: { theme: GameTheme; size?: number }) => JSX.Element> = {
  bowling: BowlingLane,
  'match-three': MatchThreeReal,
  'four-in-a-row': FourInARowReal,
};

function board(theme: GameTheme) {
  switch (theme.gameId) {
    case 'farm-grow':
      return (
        <div className="grid grid-cols-5 gap-2 items-end w-full p-2 rounded-input" style={{ background: pieceColor(theme, 'soil', '#b98a5e') }}>
          {(['sprout', 'crop-corn', 'crop-pumpkin', 'crop-sunflower', 'crop-tomato'] as const).map((id) => pieceImage(theme, id) ? <img key={id} src={pieceImage(theme, id)} alt="" className="h-14 object-contain justify-self-center" /> : <span key={id} className="h-10 w-10 justify-self-center rounded-full border-std border-border bg-[#7cc66a]" />)}
        </div>
      );
    case 'big-screen':
      return (
        <div className="grid grid-cols-[auto_1fr] items-center gap-3 w-full">
          {pieceImage(theme, 'mascot') ? <img src={pieceImage(theme, 'mascot')} alt="" className="w-16 h-16 object-contain" /> : <Star weight="fill" size={56} color="#f6c544" />}
          <span className="rounded-input border-std border-border bg-surface p-2 font-display text-2xl tracking-[0.15em] text-center">ABCDE</span>
          {pieceImage(theme, 'trophy') && <img src={pieceImage(theme, 'trophy')} alt="" className="col-span-2 h-12 justify-self-center object-contain" />}
        </div>
      );
    case 'sign-in':
      return <div className="grid grid-cols-4 gap-2">{PICTURES.map((p) => <PictureBadge key={p.id} id={p.id} theme={theme} size={44} />)}</div>;
    default:
      return (
        <div className="flex flex-wrap gap-3 justify-center items-center">
          {Array.from({ length: 6 }, (_, i) => {
            const img = pieceImage(theme, `item-${i + 1}`);
            const look = { transform: `rotate(${[-18, 12, -6, 24, -28, 8][i]}deg)`, width: `${[3, 2.25, 3.5, 2.5, 2, 3][i]}rem`, height: `${[3, 2.25, 3.5, 2.5, 2, 3][i]}rem` };
            return img
              ? <img key={i} src={img} alt="" className="object-contain" style={look} />
              : <Star key={i} weight="fill" style={look} color={pieceColor(theme, 'item-1', '#f6c544')} />;
          })}
        </div>
      );
  }
}

// Pieces a design leaves empty show the Classic look (teacher, 2026-10-31:
// "anything left empty keeps the Classic look"). The Classic sky only stays
// while the background color is still Classic's.
function withClassicArt(theme: GameTheme): GameTheme {
  const classic = classicTheme(theme.gameId);
  const keep = Object.entries(classic.pieces).filter(([id]) => !theme.pieces[id]?.image && (id !== 'background' || theme.colors.background === classic.colors.background));
  return keep.length ? { ...theme, pieces: { ...theme.pieces, ...Object.fromEntries(keep.map(([id, art]) => [id, { ...theme.pieces[id], ...art }])) } } : theme;
}
