import { cloneElement, useEffect, useId, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { m3Board, m3Ground } from './match-three/classicLook';
import { backdropStyle, pieceColor, pieceImage } from '../theme/library';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from '../ui/useReducedMotion';
import { houseFor } from '../theme/house';
import type { GameTheme } from '../theme/types';
import { CatArt, MouseArt, PoofArt, RoomArt } from './territory/art';
import { ClassicPiece } from './match-three/pieces';
import { SquareUnit, StillEye } from './googler/art';
import { DESIGNS } from './googler/googler';
import { CrayonDieFace, PK } from './castle-quest/park';
import { BUBBLE_COLORS } from './bubble-pop/manifest';
import { PATTERNS } from '../brand/PatternProposal';
import { CLASSIC_BOARD_BACK } from '../theme/colorPieces';
import { CLASSIC_TEAM_ART } from '../engine/TeamBadge';
import { Hamburger, Cat, Dog, Fish, Rocket, Sun, Crown, Heart, IceCream, Pizza, Sparkle, Star, Trophy, type Icon } from '@phosphor-icons/react';

// Cover art for each game, drawn in code (no bought art), so every game card
// and welcome screen has a picture a pre-reader recognizes. A theme never
// uploads its own cover (owner, 2026-12-04): it retextures these (GameCover theme=).

function Scatter({ icons, colors }: { icons: Icon[]; colors: string[] }) {
  const spots = [[8, 14, -12], [70, 8, 10], [40, 52, -6], [78, 58, 14], [14, 62, 8], [52, 6, -16]];
  return (
    <>
      {spots.map(([x, y, r], i) => {
        const I = icons[i % icons.length];
        return (
          <span key={i} className="absolute rounded-full border-heavy border-border flex items-center justify-center"
            style={{ left: `${x}%`, top: `${y}%`, width: '22%', aspectRatio: '1', transform: `rotate(${r}deg)`, background: colors[i % colors.length] }}>
            <I weight="fill" className="w-3/5 h-3/5" color="#241c3d" />
          </span>
        );
      })}
    </>
  );
}

// The Brand Kit's universal patterns (src/brand/PatternProposal), as the
// /brand Game mockups' covers wear them (owner, 2026-11-26).
const kitPattern = (id: string) => PATTERNS.find((x) => x.id === id)!.make(false);

// The box Match Three's board fills. Game Show, Board Game, Four in a Row,
// Bubble Pop, Googler and every future game with a board fill the very same box (owner, 2026-11-28: "set a default aspect
// ratio for games that have a specific game board ... the gameboard and
// background size to be the same ... use the match three sizing for all"):
// every board is 5:4 and 76% of the cover's height, centered on a full-bleed
// background.
// Every board sits the same height in its cover, whatever the card's shape
// (owner, 2026-11-26: "fix the sizing of the cover images").
const BOARD_BOX = 'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[76%] max-w-[92%] aspect-[5/4]';

// One cover format for every game (owner, 2026-11-30: "there should only
// ever be one cover image format that then can be retextured into the new
// custom themes"). A theme keeps the Classic cover's layout and board box and
// swaps in its own backdrop, and its own pieces where the cover shows them
// (Match Three tiles, Four in a Row discs).
// One size everywhere too (owner, 2026-12-06: "all cover photos need to be the
// same format and size"): every cover is 4:3, whatever page shows it. A
// caller's own aspect is dropped; only a cover told to fill a box (h-full,
// a game scene or a 4:3 mat) skips the 4:3 rule.
export const COVER_ASPECT = 'aspect-[4/3]';
export function coverBox(className: string) {
  const own = className.replace(/(?:\S+:)?aspect-\[[^\]]+\]/g, '').replace(/\s+/g, ' ').trim();
  return /(^|\s)h-full(\s|$)/.test(own) ? own : `${COVER_ASPECT} ${own}`;
}
export function GameCover({ gameId, className = '', theme }: { gameId: string; className?: string; theme?: GameTheme }) {
  // Each cover's own SVG ids (Quality Reviewer, 2026-12-06: no duplicate ids on a page of covers).
  const uid = useId().replace(/:/g, '');
  const el = coverArt(gameId, `relative overflow-hidden ${coverBox(className)}`, theme, uid) as ReactElement<{ style?: CSSProperties }>;
  if (!theme) return el;
  const own = el.props.style ?? {};
  return cloneElement(el, { style: { containerType: own.containerType, ...backdropStyle(theme, false) } });
}

// With no theme the cover wears Classic: the owner's crayon gems (P236,
// 2026-12-05: the play cards still showed the old drawn shapes).
const CLASSIC_GEMS = [0, 1, 2, 3, 4, 5].map((k) => `/classic/match-three/gem-${k}.webp`);
const tileArt = (theme?: GameTheme) => theme ? [0, 1, 2, 3, 4, 5].map((k) => theme.pieces[`tile-${k}`]?.image) : CLASSIC_GEMS;

function coverArt(gameId: string, base: string, theme?: GameTheme, uid = 'c') {
  const tiles = tileArt(theme);
  const discs = theme?.discs ?? [];
  switch (gameId) {
    case 'game-show': {
      // Her Classic art (owner, 2026-12-05/06): her pink curtain stage, the
      // dark purple board back with the scoreboard-style bulbs, and her pale
      // yellow striped card backs with lifted Grow Year numbers. A 4 x 3 grid
      // of cards at their real game size, 300 x 220 (owner, 2026-12-06: "i
      // want the cards to be the actual size for the game show. make the cover
      // image a 4x3 grid"). One SVG that keeps its shape, so a card is never
      // stretched whatever the cover's size.
      const CW = 15, CH = 11, G = 1.6, PX = 2.6, PY = 3.4;
      const BW = 4 * CW + 3 * G + 2 * PX, BH = 3 * CH + 2 * G + 2 * PY;
      // A theme keeps this same board and swaps in its own card back (one Game
      // Show cover in every theme: Quality Reviewer, 2026-12-06).
      const backArt = theme ? pieceImage(theme, 'card-back') : '/classic/game-show/card-back.webp';
      const backColor = theme ? pieceColor(theme, 'card-back', '#fff1b8') : '#fff1b8';
      return (
        <div className={base} style={{ background: `${CLASSIC_BOARD_BACK} url(/classic/game-show/stage.webp) center / cover` }} aria-hidden="true">
          <svg className="absolute inset-[7%]" style={{ width: '86%', height: '86%' }} viewBox={`-0.6 -0.6 ${BW + 1.2} ${BH + 1.6}`} preserveAspectRatio="xMidYMid meet">
            <defs><clipPath id={`gs-card-${uid}`}><rect width={CW} height={CH} rx="1.9" /></clipPath></defs>
            <rect x="0" y="0.8" width={BW} height={BH} rx="3.6" fill="#1d1a33" />
            <rect x="0" y="0" width={BW} height={BH} rx="3.6" fill={CLASSIC_BOARD_BACK} stroke="#1d1a33" strokeWidth="0.9" />
            {Array.from({ length: 15 }, (_, i) => {
              const x = PX + 1 + i * ((BW - 2 * PX - 2) / 14);
              return <g key={i}><circle cx={x} cy={PY / 2} r="0.55" fill={i % 2 ? '#fffaf0' : '#fabe37'} /><circle cx={x} cy={BH - PY / 2} r="0.55" fill={i % 2 ? '#fabe37' : '#fffaf0'} /></g>;
            })}
            {[100, 200, 300].map((n, r) => [0, 1, 2, 3].map((c) => {
              const x = PX + c * (CW + G), y = PY + r * (CH + G);
              return (
                <g key={`${r}-${c}`} transform={`translate(${x} ${y})`}>
                  <rect y="0.7" width={CW} height={CH} rx="1.9" fill="#1d1a33" />
                  <rect width={CW} height={CH} rx="1.9" fill={backColor} />
                  {backArt && <image href={backArt} width={CW} height={CH} preserveAspectRatio="xMidYMid slice" clipPath={`url(#gs-card-${uid})`} />}
                  <rect width={CW} height={CH} rx="1.9" fill="none" stroke="#1d1a33" strokeWidth="0.7" />
                  <text x={CW / 2} y={CH / 2 + 1.5} textAnchor="middle" fontSize="4.2" fill="#1d1a33" stroke="#fffaf0" strokeWidth="0.7" paintOrder="stroke" style={{ fontFamily: "'Grow Year', var(--font-display)" }}>{n}</text>
                </g>
              );
            }))}
          </svg>
        </div>
      );
    }
    case 'match-three':
      // Her six gems on the Lavender and Blue crystal checker, three lit in a
      // match (the board only: her cover rule, 2026-11-24).
      return (
        // Her Windowpane in the board's own colors, blue ground and lavender
        // lines, as in play (owner, 2026-12-05).
        // Her pink gems behind and her orange sparkle board back (owner, 2026-12-06), as in play.
        <div className={base} style={m3Ground()} aria-hidden="true">
          <div className={`${BOARD_BOX} rounded-[8%] border-[0.25rem] border-[#1d1a33] p-[2.5%] grid grid-cols-5 grid-rows-4 shadow-[0_0.25rem_0_#1d1a33]`} style={m3Board('4rem')}>
            {[[4, 3, 0, 1, 2], [5, 1, 1, 1, 3], [2, 0, 4, 5, 1], [3, 2, 5, 0, 4]].map((row, r) => row.map((k, c) => {
              // One of each special piece, spread over the board on the cream and
              // gold ground play gives them (owner, 2026-12-06: "show one of each of
              // the special pieces evenly distributed on the game board itself").
              const sp = ({ '0-3': 'row', '2-0': 'burst', '3-4': 'rainbow' } as Record<string, string>)[`${r}-${c}`];
              const art = sp ? (theme && pieceImage(theme, `special-${sp}`)) || `/classic/match-three/special-${sp}.webp` : tiles[k];
              return (
                <span key={`${r}-${c}`} className="relative grid place-items-center">
                  {sp && <span className="absolute inset-[6%] rounded-full" style={{ background: '#FFFAF0', border: '0.12rem solid #1d1a33', boxShadow: 'inset 0 0 0 0.2rem #FABE37' }} />}
                  {art ? <img src={art} alt="" className="relative w-[78%] h-[78%] object-contain" draggable="false" /> : <ClassicPiece kind={k} className="w-[78%] h-[78%]" />}
                </span>
              );
            }))}
            {/* One outline around the whole match, as in play (owner, 2026-12-04). */}
            <span className="absolute rounded-[0.6rem] border-[0.22rem] border-[#1d1a33] pointer-events-none" style={{ left: '21.5%', top: '26.56%', width: '57%', height: '23.44%' }} />
          </div>
        </div>
      );
    case 'googler': {
      // The Classic board as it plays now (her cover rule, 2026-11-01, and her
      // Googler changes, 2026-11-26): eyes alone in their cells with no block
      // behind, the eye bar with XP on top, a Tee over its landing spot.
      // In Match Three's board box like every board game (owner, 2026-11-28:
      // "the googler board should be the same format as match three"). The
      // board only, like Match Three: no eye bar, no XP, no score (owner,
      // 2026-11-30: "there should never be anything but the gameboard").
      // Seven rows so the cells stay square in the 5:4 box.
      const stack = ['........', '........', '.  1....', '33.15...', '3e55.666', '22.44e66', '01e10.66'];
      const cw = 12.5, chh = 100 / 7;
      return (
        <div className={base} style={{ backgroundColor: '#f6f0e4', ...kitPattern('cutpaper-pastel') }} aria-hidden="true">
          <div className={`${BOARD_BOX} rounded-[8%] border-[0.25rem] border-[#1d1a33] bg-[#fffaf0] p-[2.5%] shadow-[0_0.25rem_0_#1d1a33] flex flex-col`}>
            <div className="relative flex-1 min-h-0" style={{ backgroundImage: 'linear-gradient(#ddd6ff 1px, transparent 1px), linear-gradient(90deg, #ddd6ff 1px, transparent 1px)', backgroundSize: `${cw}% ${chh}%` }}>
              {stack.flatMap((row, r) => row.split('').map((ch, c) => {
                if (ch === '.' || ch === ' ') return null;
                return (
                  <span key={`${r}-${c}`} className="absolute grid place-items-center" style={{ left: `${c * cw}%`, top: `${r * chh}%`, width: `${cw}%`, height: `${chh}%` }}>
                    {ch === 'e' ? <StillEye look={[r % 2 ? 0.7 : -0.5, -0.6]} className="h-[84%] aspect-square" /> : <SquareUnit design={Number(ch) % 5} art={theme && pieceImage(theme, DESIGNS[Number(ch) % 5].id)} className="w-full h-full" />}
                  </span>
                );
              }))}
              {[[0, 4], [0, 5], [0, 6], [1, 5]].map(([r, c]) => <span key={`h${r}${c}`} className="absolute" style={{ left: `${c * cw}%`, top: `${r * chh}%`, width: `${cw}%`, height: `${chh}%` }}><SquareUnit design={2} art={theme && pieceImage(theme, DESIGNS[2].id)} className="w-full h-full" /></span>)}
            </div>
          </div>
        </div>
      );
    }
    case 'four-in-a-row': {
      // The approved rack (batch 7, 2026-11-24): a bright blue rack with cream
      // holes on the cream squiggle stage, her beach ball and donut pieces, a
      // gold line through the four, the next piece waiting beside the rack's top
      // (inside the cover now the rack stands as tall as Match Three's board).
      const grid = ['......', '......', '...g..', '..gp..', '.gpp..', 'gpgpp.'];
      return (
        <div className={base} style={{ backgroundColor: '#f6f0e4', ...kitPattern('squiggle-pastel'), backgroundPosition: 'center', backgroundSize: '45% auto' }} aria-hidden="true">
          {/* The rack stands as tall as Match Three's board (owner, 2026-11-25). */}
          <div className={BOARD_BOX}><svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 80">
            <rect x="1" y="1" width="98" height="78" rx="7" fill="#4ba3e8" stroke="#1d1a33" strokeWidth="1.8" />
            {grid.map((row, r) => row.split('').map((ch, c) => {
              const cx = 13 + c * 14.8, cy = 10.5 + r * 11.8;
              if ((ch === 'p' || ch === 'g') && discs.length) return <image key={`${r}-${c}`} href={discs[(ch === 'p' ? 0 : 1) % discs.length].image} x={cx - 5.2} y={cy - 5.2} width="10.4" height="10.4" />;
              // Classic pieces are her round player icons, as in play (Art Director, 2026-12-06).
              if (ch === 'p' || ch === 'g') return <g key={`${r}-${c}`}><circle cx={cx} cy={cy} r="4.8" fill="#fffaf0" stroke="#1d1a33" strokeWidth="1" /><image href={CLASSIC_TEAM_ART[ch === 'p' ? 0 : 1]} x={cx - 5} y={cy - 5} width="10" height="10" preserveAspectRatio="xMidYMid meet" /></g>;
              return <circle key={`${r}-${c}`} cx={cx} cy={cy} r="4.8" fill="#fffaf0" stroke="#1d1a33" strokeWidth="1" />;
            }))}
            <path d="M13 69.5 L57.4 34.1" stroke="#1d1a33" strokeWidth="3.8" strokeLinecap="round" /><path d="M13 69.5 L57.4 34.1" stroke="#fabe37" strokeWidth="2" strokeLinecap="round" />
          </svg></div>
        </div>
      );
    }
    case 'cast-catch':
      // The Classic lake: wooden boat at the top left, Kenney fish and floor.
      return (
        <div className={base} style={{ background: 'linear-gradient(180deg, #cfe9ff 0 22%, #6cc0e5 22% 60%, #3f8fc4 100%)' }} aria-hidden="true">
          <svg className="absolute" style={{ left: '-8%', top: '2%', width: '42%' }} viewBox="0 -60 320 180">
            <path d="M10 40 L300 40 Q290 90 240 112 L60 112 Q20 90 10 40 Z" fill="#a0683a" stroke="#000" strokeWidth="6" strokeLinejoin="round" />
            <path d="M6 34 L304 34 L300 44 L10 44 Z" fill="#7a4a24" stroke="#000" strokeWidth="6" strokeLinejoin="round" />
            <line x1="250" y1="36" x2="330" y2="-50" stroke="#5b3a1e" strokeWidth="8" strokeLinecap="round" />
          </svg>
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="none"><path d="M30 6 Q52 4 62 30" stroke="#000" strokeWidth="0.5" fill="none" /></svg>
          <span className="absolute w-[8%] aspect-square rounded-full border-bold border-border" style={{ left: '58%', top: '44%', background: '#e5635f' }} />
          {[['seaweed-green-a', 4, 22], ['rock-a', 22, 16], ['seaweed-pink-a', 74, 20], ['rock-b', 86, 14], ['seaweed-orange-a', 56, 18]].map(([n, x, w]) => (
            <img key={n as string} src={`/classic/cast-catch/${n}.svg`} alt="" className="absolute bottom-0 h-auto" style={{ left: `${x}%`, width: `${w}%` }} draggable="false" />
          ))}
          {[['fish-orange', 12, 58, 22, 1], ['fish-blue', 64, 62, 20, -1], ['fish-pink', 38, 74, 18, 1]].map(([n, x, y, w, d]) => (
            <img key={n as string} src={`/classic/cast-catch/${n}.svg`} alt="" className="absolute h-auto" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, transform: `scaleX(${d})` }} draggable="false" />
          ))}
        </div>
      );
    case 'memory-match':
      return (
        <div className={base} style={{ containerType: 'inline-size', background: 'linear-gradient(160deg, #ddfcc6, #ddd6ff)' }} aria-hidden="true">
          <div className="absolute inset-[10%] grid grid-cols-4 gap-[4%]">
            {['?', '', 'cat', '', '', '2+2', '', '4'].map((v, i) => (
              <span key={i} className="rounded-lg border-bold border-border flex items-center justify-center font-display text-[clamp(8px,4cqw,22px)]" style={{ background: v ? (i % 2 ? '#fdfd94' : '#fbfcf8') : '#ddd6ff', transform: `rotate(${(i % 3) - 1}deg)` }}>{v}</span>
            ))}
          </div>
        </div>
      );
    case 'flashcards':
      return (
        <div className={base} style={{ containerType: 'inline-size', background: 'linear-gradient(160deg, #fdfd94, #ed9d75)' }} aria-hidden="true">
          {[[18, 22, -8, '#fbfcf8', ''], [28, 18, 4, '#fbfcf8', ''], [36, 24, -2, '#fbfcf8', '2 + 3 = ?']].map(([x, y, r, bg, txt], i) => (
            <span key={i} className="absolute w-[50%] aspect-[8/5] rounded-xl border-heavy border-border flex items-center justify-center font-display text-[clamp(10px,7cqw,34px)]" style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${r}deg)`, background: bg as string }}>{txt}</span>
          ))}
        </div>
      );
    case 'match-up':
      return (
        <div className={base} style={{ containerType: 'inline-size', background: 'linear-gradient(160deg, #ddd6ff, #ddfcc6)' }} aria-hidden="true">
          <div className="absolute inset-[10%] grid grid-cols-2 gap-x-[18%] gap-y-[6%]">
            {['3 + 4', '7', 'cat', 'animal', 'red', 'color'].map((v, i) => (
              <span key={i} className="rounded-lg border-bold border-border flex items-center justify-center font-display text-[clamp(8px,5cqw,24px)]" style={{ background: i % 2 ? '#fdfd94' : '#fbfcf8' }}>{v}</span>
            ))}
          </div>
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="none"><path d="M42 14 L58 14 M42 31 L58 31 M42 48 L58 48" stroke="#000" strokeWidth="1.5" strokeDasharray="3 2" /></svg>
        </div>
      );
    case 'bowling':
      // The approved alley (batch 7, 2026-11-24): the cream confetti wall over
      // the Lemon rail, a Peach lane with white pins on Lavender, a flat ball.
      return (
        <div className={base} style={{ background: '#ddd6ff' }} aria-hidden="true">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
            <rect x="0" y="0" width="160" height="30" fill="#f6f0e4" />
            {[[12, 12, '#1fb5a8'], [34, 20, '#f055a5'], [58, 11, '#ccd537'], [98, 13, '#6a45f0'], [122, 21, '#4ba3e8'], [146, 12, '#f055a5'], [80, 21, '#ff9b28']].map(([x, y, c], i) => (
              i % 2 ? <path key={i} d={`M${x as number - 3} ${y as number - 3} l6 6 M${x as number + 3} ${y as number - 3} l-6 6`} stroke={c as string} strokeWidth="2.6" strokeLinecap="round" />
                : <circle key={i} cx={x as number} cy={y as number} r="3" fill={c as string} />
            ))}
            <rect x="0" y="28" width="160" height="4" fill="#fabe37" stroke="#1d1a33" strokeWidth="1" />
            <path d="M66 32 H94 L128 100 H32 Z" fill="#c9bffb" stroke="#1d1a33" strokeWidth="1.2" />
            <path d="M69 32 H91 L120 100 H40 Z" fill="#ffd9b3" stroke="#1d1a33" strokeWidth="1.2" />
            {[-12, -6, 0, 6, 12].map((d) => <path key={d} d={`M${80 + d * 0.4} 32 L${80 + d * 1.6} 100`} stroke="#ff9b28" strokeWidth="0.5" opacity="0.7" />)}
            {[[80, 36], [76.5, 38.5], [83.5, 38.5], [73, 41], [80, 41], [87, 41]].map(([x, y], i) => (
              <g key={i}><path d={`M${x} ${y - 4.5} c2 0 2 2.5 1.2 4.2 c1.6 2.4 1.8 5 0 6.6 h-2.4 c-1.8 -1.6 -1.6 -4.2 0 -6.6 c-.8 -1.7 -.8 -4.2 1.2 -4.2 Z`} fill="#fffaf0" stroke="#1d1a33" strokeWidth="0.6" /><path d={`M${x - 1.1} ${y - 0.6} h2.2`} stroke="#f055a5" strokeWidth="0.7" /></g>
            ))}
            <path d="M80 82 Q84 64 80 48" stroke="#1d1a33" strokeWidth="1" strokeDasharray="0.1 2.6" strokeLinecap="round" fill="none" />
            {/* Classic rolls her player icon as the ball, as in play (Art Director, 2026-12-06). */}
            <image href={CLASSIC_TEAM_ART[0]} x="70.5" y="71" width="19" height="19" preserveAspectRatio="xMidYMid meet" />
          </svg>
        </div>
      );
    case 'road-hop':
      return (
        <div className={base} style={{ background: '#8fe3a0' }} aria-hidden="true">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
            <rect x="0" y="18" width="100" height="26" fill="#4a4f6a" /><rect x="0" y="56" width="100" height="26" fill="#4a4f6a" />
            <path d="M0 31 H100 M0 69 H100" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="6 5" />
            {[[8, 21, '#e5635f'], [62, 21, '#6aa9e9'], [30, 59, '#f6c544'], [80, 59, '#c58ce8']].map(([x, y, c], i) => (
              <g key={i} transform={`translate(${x} ${y})`}><rect x="0" y="4" width="18" height="8" rx="3" fill={c as string} stroke="#000" strokeWidth="1" /><circle cx="4" cy="13" r="2.4" fill="#241c3d" /><circle cx="14" cy="13" r="2.4" fill="#241c3d" /></g>
            ))}
            <g transform="translate(50 92) scale(1.1)"><ellipse cx="0" cy="0" rx="9" ry="6.5" fill="#9bd35a" stroke="#000" strokeWidth="1" /><circle cx="-4.5" cy="-6.5" r="3.6" fill="#9bd35a" stroke="#000" strokeWidth="1" /><circle cx="4.5" cy="-6.5" r="3.6" fill="#9bd35a" stroke="#000" strokeWidth="1" /><circle cx="-4.5" cy="-6.5" r="1.9" fill="#fff" /><circle cx="4.5" cy="-6.5" r="1.9" fill="#fff" /><circle cx="-4.2" cy="-6.8" r="1" fill="#241c3d" /><circle cx="4.8" cy="-6.8" r="1" fill="#241c3d" /></g>
            <path d="M50 80 L50 50" stroke="#fdfd94" strokeWidth="2.5" strokeDasharray="2 4" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'farm-grow':
      return (
        <div className={base} style={{ background: '#bfe6a0' }} aria-hidden="true">
          <div className="absolute inset-x-0 top-0 h-[28%] bg-[#bfe8ff] border-b-[3px] border-border" />
          <svg viewBox="0 0 100 62" className="absolute inset-0 w-full h-full">
            <circle cx="14" cy="9" r="6" fill="#ffd84d" stroke="#000" strokeWidth="1" />
            <path d="M70 18 L82 9 L94 18 V34 H70 Z" fill="#e5635f" stroke="#000" strokeWidth="1.2" strokeLinejoin="round" /><rect x="78" y="24" width="8" height="10" fill="#fbfcf8" stroke="#000" strokeWidth="1" />
            {[[8, 24], [30, 24], [52, 24], [8, 43], [30, 43], [52, 43]].map(([x, y], i) => <rect key={i} x={x} y={y} width="19" height="16" rx="2" fill="#b98a5e" stroke="#000" strokeWidth="1.2" />)}
            {[[17, 36, '#f6c544'], [39, 36, '#e5635f'], [61, 55, '#f39a6b'], [17, 55, '#ffd84d']].map(([x, y, c], i) => <g key={i}><path d={`M${x} ${y} V${(y as number) - 8}`} stroke="#2f7d32" strokeWidth="1.5" /><circle cx={x as number} cy={(y as number) - 9} r="3.4" fill={c as string} stroke="#000" strokeWidth="1" /></g>)}
            <path d="M41 52 Q37 48 36 51 M41 52 Q45 48 46 51" fill="#7cc66a" stroke="#000" strokeWidth="0.8" />
          </svg>
        </div>
      );
    case 'lunch-rush':
      return (
        <div className={base} style={{ background: '#fde2c4' }} aria-hidden="true">
          <div className="absolute inset-x-0 top-0 h-[16%] border-b-[3px] border-border" style={{ background: 'repeating-linear-gradient(90deg, #e5635f 0 10%, #fbfcf8 10% 20%)' }} />
          <div className="absolute inset-x-0 bottom-0 h-[30%] border-t-[3px] border-border" style={{ background: '#ed9d75' }} />
          {[[8, Pizza, '#f6c544'], [38, IceCream, '#f6a5c0'], [68, Hamburger, '#f39a6b']].map(([x, I, c], i) => {
            const S = I as Icon;
            return <span key={i} className="absolute w-[24%] aspect-square rounded-full border-heavy border-border flex items-center justify-center" style={{ left: `${x}%`, top: '28%', background: c as string }}><S weight="fill" className="w-3/5 h-3/5" color="#241c3d" /></span>;
          })}
          <Heart weight="fill" className="absolute right-[6%] bottom-[8%] w-[14%] h-auto" color="#e5635f" />
        </div>
      );
    case 'territory':
      // The living room (teacher, 2026-11-24): mice out of the mouse hole,
      // cats on the rug, one mouse caught in a puff of stars.
      return (
        <RoomArt className={base}>
          {([[30, 84, 0, 20], [48, 90, 3, 22], [16, 92, 5, 21]] as const).map(([x, y, k, h], i) => <CatArt key={i} look={k} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${x}%`, top: `${y}%`, height: `${h}%`, width: 'auto' }} />)}
          {([[72, 74, 0], [86, 84, 1], [62, 88, 2]] as const).map(([x, y, k], i) => <MouseArt key={i} look={k} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${x}%`, top: `${y}%`, height: '16%', width: 'auto' }} />)}
          <PoofArt className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: '60%', top: '70%', height: '18%', width: 'auto' }} />
        </RoomArt>
      );
    case 'bubble-pop':
      // The approved in-play look (batch 7, 2026-11-24): flat brand bubbles at
      // the top of the pale-blue playfield on the cream doodle stage, the
      // dotted aim line and the loaded bubble.
      return (
        <div className={base} style={{ backgroundColor: '#f6f0e4', ...kitPattern('doodle'), backgroundPosition: 'center', backgroundSize: '40% auto' }} aria-hidden="true">
          {/* The playfield stands as tall as Match Three's board (owner, 2026-11-25). */}
          <div className={BOARD_BOX}><svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 80">
            <rect x="1" y="1" width="98" height="78" rx="7" fill="#bfdff3" stroke="#1d1a33" strokeWidth="1.8" />
            {Array.from({ length: 4 }, (_, r) => Array.from({ length: r % 2 ? 12 : 13 }, (_, c) => {
              const k = (r * 3 + c * 5) % BUBBLE_COLORS.length;
              return <circle key={`${r}-${c}`} cx={8 + c * 7 + (r % 2 ? 3.5 : 0)} cy={8 + r * 6.2} r="3.3" fill={BUBBLE_COLORS[k]} stroke="#1d1a33" strokeWidth="0.8" />;
            }))}
            <path d="M3 37 H97" stroke="#f055a5" strokeWidth="1" strokeDasharray="2 1.6" />
            <path d="M50 70 L62 30" stroke="#1d1a33" strokeWidth="1.1" strokeDasharray="0.1 2.4" strokeLinecap="round" />
            <circle cx="50" cy="70" r="4.6" fill="#f055a5" stroke="#1d1a33" strokeWidth="1" />
            <path d="M47.6 68.2 q1.2-1.8 3-2" stroke="#fffaf0" strokeWidth="1" fill="none" strokeLinecap="round" />
          </svg></div>
        </div>
      );
    case 'castle-quest': {
      // Her Classic art (owner, 2026-12-05/06; P203 "the board game cover needs
      // to be redesigned to match the new standard"): her crayon meadow, and a
      // board of 4 x 3 squares (owner, 2026-12-06: "Cover image for board game
      // should be 4x3 cards") winding from her arrow Start to her flag Finish,
      // every square with the automatic black border it wears in play (owner,
      // 2026-12-06: "Board game places tiles should always have an auto boarder
      // around them"). Her round player icons once waited beside Start (P237); since 2026-12-06 three sit on the board (below), and the
      // die rests on the grass.
      const SQ = [1, 2, 3, 4].map((n) => `/classic/castle-quest/squares/square-${n}.webp`);
      const trail: [number, number][] = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [2, 1], [1, 1], [0, 1], [0, 2], [1, 2], [2, 2], [3, 2]];
      const src = (i: number) => (i === 0 ? '/classic/castle-quest/squares/start.webp' : i === trail.length - 1 ? '/classic/castle-quest/squares/finish.webp' : SQ[(i - 1) % 4]);
      // Even gaps (Art Director, 2026-12-06): the board box is exactly four
      // squares by three with one gap size, in units of 100 x 74. Small ink
      // chevrons between squares and a bend at each row end show the way.
      // One SVG that keeps its shape, so every square is a true 1:1 square at
      // any cover size and the art is never stretched (owner, 2026-12-06:
      // "Board game tiles should always be 1:1 and should never be resized").
      const X = (c: number) => c * 26, Y = (r: number) => r * 26, S = 22;
      return (
        <div className={base} style={{ background: `${PK.mint} url(/classic/castle-quest/meadow.webp) center / cover` }} aria-hidden="true">
          <svg className="absolute" style={{ left: '3%', top: '9%', width: '88%', height: '82%' }} viewBox="-8 -3 116 87" preserveAspectRatio="xMidYMid meet">
            <defs>
              <clipPath id={`cq-square-${uid}`}><rect width={S} height={S} rx="4.8" /></clipPath>
              <clipPath id={`cq-icon-${uid}`}><circle cx="6.5" cy="6.5" r="6.5" /></clipPath>
            </defs>
            <g fill="none" stroke="#1d1a33" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
              {[0, 1, 2].map((r) => [0, 1, 2].map((c) => {
                const x = X(c) + 24, y = Y(r) + 11, d = r === 1 ? -1 : 1;
                return <path key={`${r}-${c}`} d={`M${x - 0.9 * d} ${y - 1.6} L${x + 0.9 * d} ${y} L${x - 0.9 * d} ${y + 1.6}`} />;
              }))}
              <path d="M100.8 11 C106.5 11 106.5 37 100.8 37" /><path d="M103 34.6 L100.8 37 L103.4 38.8" />
              <path d="M-0.8 37 C-6.5 37 -6.5 63 -0.8 63" /><path d="M-3 60.6 L-0.8 63 L-3.4 64.8" />
            </g>
            {trail.map(([c, r], i) => (
              <g key={i} data-cover-square transform={`translate(${X(c)} ${Y(r)}) rotate(${[-2, 1.5, -1, 2, -1.5, 1][i % 6]} ${S / 2} ${S / 2})`}>
                <rect y="0.9" width={S} height={S} rx="4.8" fill="#1d1a33" />
                <rect width={S} height={S} rx="4.8" fill="#fffaf0" />
                <image href={src(i)} width={S} height={S} preserveAspectRatio="xMidYMid meet" clipPath={`url(#cq-square-${uid})`} />
                <rect width={S} height={S} rx="4.8" fill="none" stroke="#1d1a33" strokeWidth="0.9" />
              </g>
            ))}
            {/* Three of her player icons on the board (owner, 2026-12-06: "one piece on
                start, one piece on the 3 tile and one piece on the 10th"), counted the way
                play counts moves: Start is 0. The one on Start rests on its lower right
                corner so the whole arrow shows (Art Director, 2026-12-06). */}
            {([[0, 8, 8], [3, 0, 0], [10, 0, 0]] as const).map(([at, dx, dy], k) => {
              const [c, r] = trail[at];
              return (
                <g key={k} data-cover-piece transform={`translate(${X(c) + S / 2 - 6.5 + dx} ${Y(r) + S / 2 - 6.5 + dy})`}>
                  <circle cx="6.5" cy="7.2" r="6.5" fill="#1d1a33" />
                  <circle cx="6.5" cy="6.5" r="6.5" fill="#fffaf0" />
                  <image href={CLASSIC_TEAM_ART[k]} width="13" height="13" preserveAspectRatio="xMidYMid meet" clipPath={`url(#cq-icon-${uid})`} />
                  <circle cx="6.5" cy="6.5" r="6.5" fill="none" stroke="#1d1a33" strokeWidth="0.7" />
                </g>
              );
            })}
          </svg>
          {/* The die rests on the grass beside the board, clear of the finish square (owner, 2026-11-26). */}
          <span className="absolute right-[1.5%] bottom-[5%] w-[9.5%] rotate-6"><CrayonDieFace value={3} size="100%" /></span>
        </div>
      );
    }
    case 'pinball':
      // Mirrors the game: pockets in a line across the top, bonus lights,
      // three pop bumpers, the numbered lanes, rails, flippers and the ball.
      return (
        <div className={base} style={{ background: 'linear-gradient(180deg, #3a528c, #22336e)' }} aria-hidden="true">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="xMidYMid slice">
            {[['#ff9b54', 60], ['#fbc94a', 100], ['#f2735f', 30], ['#8fe3a0', 80]].map(([c, v], i) => (
              <g key={i}><rect x={12 + i * 19} y="2" width="19" height="10" fill={c as string} stroke="#000" strokeWidth="0.6" /><text x={21.5 + i * 19} y="9.6" textAnchor="middle" fontSize="5" fontWeight="900" fill="#fff" stroke="#000" strokeWidth="0.6" paintOrder="stroke">{v}</text></g>
            ))}
            <rect x="16" y="13.5" width="68" height="3.6" rx="1.8" fill="#000" opacity="0.4" />
            {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={21 + k * 9} cy="15.3" r="1.3" fill={k < 3 ? '#fdfd94' : '#1d2440'} stroke={k < 3 ? '#000' : '#fff'} strokeWidth="0.3" />)}
            {[[30, 24], [50, 30], [70, 24]].map(([x, y]) => (
              <g key={x}><circle cx={x} cy={y} r="4.4" fill="#fff" stroke="#000" strokeWidth="0.4" /><circle cx={x} cy={y} r="3.6" fill="#f2735f" stroke="#000" strokeWidth="0.4" /><circle cx={x} cy={y} r="1.5" fill="#fff" /></g>
            ))}
            {['#f6c544', '#9b7be0', '#ef5d7a', '#4fb6d8', '#f39ac0'].map((c, i) => (
              <g key={c}><rect x={16 + i * 13.6} y="37" width="13.6" height="6.4" fill={c} stroke="#000" strokeWidth="0.5" /><text x={22.8 + i * 13.6} y="42.3" textAnchor="middle" fontSize="4.6" fontWeight="900" fill="#fff" stroke="#000" strokeWidth="0.6" paintOrder="stroke">{i + 1}</text></g>
            ))}
            <path d="M14 46 L30 58 M86 46 L70 58" stroke="#c9d3ea" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M33 56 L45 59 L45 60 L33 58 Z M67 56 L55 59 L55 60 L67 58 Z" fill="#fdfd94" stroke="#000" strokeWidth="0.5" />
            <circle cx="50" cy="56" r="2.6" fill="#e7ecf5" stroke="#000" strokeWidth="0.5" /><circle cx="49.2" cy="55.2" r="0.8" fill="#fff" />
          </svg>
        </div>
      );
    case 'big-screen':
      return <div className={base} style={{ background: 'linear-gradient(160deg, #fdfd94, #ff9a8b)' }} aria-hidden="true"><Scatter icons={[Trophy, Star, Crown, Sparkle, Star, Trophy]} colors={['#fdfd94', '#ffd166', '#fbfcf8', '#ddd6ff', '#ffffff', '#fdfd94']} /></div>;
    case 'sign-in':
      return <div className={base} style={{ background: 'linear-gradient(160deg, #ddfcc6, #ddd6ff)' }} aria-hidden="true"><Scatter icons={[Cat, Dog, Fish, Sun, Rocket, Heart]} colors={['#fdfd94', '#ed9d75', '#ddd6ff', '#ffd166', '#cdd7fb', '#e5635f']} /></div>;
    case 'question-tracker':
    default:
      // The teacher's Classic sky for the Question Tracker (2026-10-31).
      return (
        <div className={base} style={{ background: '#2b3a7a url(/classic/question-tracker/background.webp) center / cover' }} aria-hidden="true">
          {[[8, 10, 22, -12, 1], [62, 6, 26, 10, 2], [80, 46, 16, 18, 3], [30, 40, 28, -6, 4], [52, 26, 14, 24, 5], [6, 58, 18, 8, 6]].map(([x, y, w, r, k], i) => (
            <img key={i} src={`/classic/question-tracker/item-${k}.webp`} alt="" className="absolute h-auto" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, transform: `rotate(${r}deg)` }} draggable="false" />
          ))}
        </div>
      );
  }
}

// A designed theme's cover: the one standard cover format retextured with the
// theme (owner, 2026-12-04: "no cover image piece in any game", covers are the
// standard cover retextured with the theme; 2026-11-30: one cover format). A
// room theme (the Question Tracker's Pet Room) keeps its room with a few pets.
// Never a game-name label on a cover image (owner, 2026-11-26).
export function ThemeCover({ theme, className = '' }: { theme: GameTheme; className?: string }) {
  const room = theme.pieces.background?.image;
  if (theme.itemImages?.length && room) {
    return (
      <div className={`relative overflow-hidden ${coverBox(className)}`} style={{ background: `${theme.colors.background} center / cover url("${room}")` }} aria-hidden="true">
        {theme.itemImages.slice(0, 4).map((src, i) => (
          <img key={src} src={src} alt="" className="absolute w-[17%] object-contain" style={{ left: `${12 + i * 21}%`, bottom: `${8 + (i % 2) * 10}%`, imageRendering: theme.pixelArt ? 'pixelated' : undefined }} />
        ))}
      </div>
    );
  }
  return <GameCover gameId={theme.gameId} theme={theme} className={className} />;
}

// A game card's cover: a game with Gamify's designed themes shows them
// (teacher, 2026-10-31: "show them instead of the default"), and hovering
// for 3 seconds moves to the next one, cycling through, then Classic.
export function CyclingCover({ gameId, className = '' }: { gameId: string; className?: string }) {
  const looks = houseFor(gameId);
  const [i, setI] = useState(0);
  const timer = useRef<number | null>(null);
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const count = looks.length + 1; // Classic first (the main design), then the designed themes
  // Hovering anywhere on the card (or focusing it) starts the cycle.
  useEffect(() => {
    if (!looks.length) return;
    const card = box.current?.closest('a, li, article, [data-card]') ?? box.current;
    if (!card) return;
    const start = () => { if (!timer.current) timer.current = window.setInterval(() => setI((n) => (n + 1) % count), 3000); };
    const stop = () => { if (timer.current) { window.clearInterval(timer.current); timer.current = null; } };
    card.addEventListener('mouseenter', start); card.addEventListener('mouseleave', stop);
    card.addEventListener('focusin', start); card.addEventListener('focusout', stop);
    return () => { stop(); card.removeEventListener('mouseenter', start); card.removeEventListener('mouseleave', stop); card.removeEventListener('focusin', start); card.removeEventListener('focusout', stop); };
  }, [looks.length, count]);
  if (!looks.length) return <GameCover gameId={gameId} className={className} />;
  return (
    <div ref={box} className={`relative overflow-hidden ${coverBox(className)}`}>
      <AnimatePresence initial={false}>
        <motion.div key={i} className="absolute inset-0" initial={reduce ? { opacity: 0 } : { opacity: 0, x: '12%' }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, x: '-12%' }} transition={{ duration: 0.45 }}>
          {i === 0 ? <GameCover gameId={gameId} className="w-full h-full" /> : <ThemeCover theme={looks[i - 1]} className="w-full h-full" />}
        </motion.div>
      </AnimatePresence>
      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1" aria-hidden="true">
        {Array.from({ length: count }, (_, k) => <span key={k} className={`w-2 h-2 rounded-full border border-border ${k === i ? 'bg-mint' : 'bg-surface/80'}`} />)}
      </span>
    </div>
  );
}
