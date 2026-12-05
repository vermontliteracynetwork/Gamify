import { photoGround } from './photoFill';
import { classicTheme } from './classic';
import { startersFor } from './starters';
import { houseFor } from './house';
import type { GameTheme } from './types';
import { QUESTION_BACKGROUND_ID } from './questionBackground';
import { PATTERNS } from '../brand/PatternProposal';

// Every game plays Classic free; other themes come from the Theme Builder
// (the teacher's own designs and library themes made in the owner's
// developer view) and Gamify's starter themes (Plus and Pro; off for now,
// see STARTERS_IN_GAMES).
export function themesFor(gameId: string, made: GameTheme[] = []): GameTheme[] {
  return [classicTheme(gameId), ...made.filter((th) => th.gameId === gameId), ...houseFor(gameId), ...startersFor(gameId)];
}

export function pieceColor(theme: GameTheme | undefined, piece: string, fallback: string): string {
  return theme?.pieces[piece]?.color ?? fallback;
}

export function pieceImage(theme: GameTheme | undefined, piece: string): string | undefined {
  return theme?.pieces[piece]?.image;
}

// Background for a designed piece: its artwork over its color, or the color.
export function pieceFill(theme: GameTheme | undefined, piece: string, fallback: string): React.CSSProperties {
  const color = pieceColor(theme, piece, fallback);
  const image = pieceImage(theme, piece);
  // A background is never cut off on a portrait screen (owner, 2026-12-05).
  if (image && piece === 'background') return photoGround(image, color);
  return { background: image ? `${color} center / cover no-repeat url("${image}")` : color };
}

// Patterns drawn with gradients over a color.
function patternStyle(bg: string, pattern: 'dots' | 'stripes' | 'waves' | 'checks'): React.CSSProperties {
  const ink = pattern === 'dots' ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.35)';
  switch (pattern) {
    case 'dots': return { backgroundColor: bg, backgroundImage: `radial-gradient(${ink} 1.5px, transparent 1.6px), radial-gradient(${ink} 1px, transparent 1.1px)`, backgroundSize: '46px 46px, 23px 23px', backgroundPosition: '0 0, 11px 17px' };
    case 'checks': return { backgroundColor: bg, backgroundImage: `linear-gradient(45deg, ${ink} 25%, transparent 25%, transparent 75%, ${ink} 75%), linear-gradient(45deg, ${ink} 25%, transparent 25%, transparent 75%, ${ink} 75%)`, backgroundSize: '48px 48px', backgroundPosition: '0 0, 24px 24px' };
    case 'stripes': return { backgroundColor: bg, backgroundImage: `repeating-linear-gradient(135deg, ${ink} 0 14px, transparent 14px 28px)` };
    case 'waves': return { backgroundColor: bg, backgroundImage: `radial-gradient(circle at 50% 120%, ${ink} 30%, transparent 31%)`, backgroundSize: '60px 30px' };
  }
}

// The question screen's background (owner, 2026-12-04: "a solid color that is
// selected by the theme designer. It can also be a simple pattern"), never the
// game itself. The designer uploads it like every other piece (the piece
// 'question-background', drawn over the whole screen behind the card);
// themes that leave it empty wear their own background color. Themes saved
// before the upload keep their old color, pattern or picture.
export function questionGroundStyle(theme: GameTheme, plain: boolean): { style: React.CSSProperties; frame?: string } {
  const g = theme.questionGround;
  const color = g?.color ?? theme.colors.background;
  const picture = theme.pieces[QUESTION_BACKGROUND_ID]?.image ?? theme.pieces['question-frame']?.image;
  return { style: !plain && g?.pattern ? patternStyle(color, g.pattern) : { background: color }, frame: plain ? undefined : picture };
}

// CSS for a theme's backdrop. Patterns are drawn with gradients (no files).
export function backdropStyle(theme: GameTheme, plain: boolean, calm = false): React.CSSProperties {
  const bg = theme.colors.background;
  if (plain || theme.backdrop.kind === 'color') return { background: bg };
  if (theme.backdrop.kind === 'kit') {
    const id = theme.backdrop.pattern;
    const p = PATTERNS.find((x) => x.id === id);
    return p ? { backgroundColor: bg, ...p.make(calm) } : { background: bg };
  }
  // Never cut off on a portrait screen (owner, 2026-12-05): photoGround.
  if (theme.backdrop.kind === 'image') return theme.backdrop.tile ? { background: `${bg} 0 0 / 240px repeat url("${theme.backdrop.src}")` } : photoGround(theme.backdrop.src, bg);
  return patternStyle(bg, theme.backdrop.pattern);
}
