import type { CSSProperties } from 'react';

// Classic Match Three's own art (owner, 2026-12-06: "use the pink for the
// backgrounds of the classic match three game. then use the orange sparkle for
// back of game board for match three"): her crayon gems on pink behind the
// game, and her orange sparkle paper behind the board's checker. One look for
// the game, its Theme Builder preview and its cover. Seen, never handed out.
export const M3_PINK = '#ffcbe1';
export const M3_SPARKLE = '#f4d3b6';
export const m3Ground = (plain = false): CSSProperties => plain
  ? { background: M3_PINK }
  : { background: `${M3_PINK} url("/classic/match-three/background.webp") center / cover no-repeat` };
export const m3Board = (tile = '15rem'): CSSProperties => ({ background: `${M3_SPARKLE} url("/classic/match-three/board-back.webp") 0 0 / ${tile} repeat` });
