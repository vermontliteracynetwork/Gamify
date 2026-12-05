import { getGame } from '../games/registry';
import { defaultItems, ownItemImage, savedItems } from './items';
import type { GameTheme } from './types';

// Public themes are complete themes (owner, 2026-12-05: "community public
// themes MUST have all items rethemed (renaming is not required) to qualify
// for public"): every piece the game's Theme Builder lists, its power-ups
// too, has its own picture (or, for themes saved before the colors went
// away, its own color). Names can stay the defaults. Private and class use
// never needs this. Returns the names of the pieces still to design, in the
// Theme Builder's order.
export function missingArt(theme: GameTheme): string[] {
  const game = getGame(theme.gameId);
  if (!game) return [];
  const has = (id: string) => {
    const p = theme.pieces?.[id];
    if (p?.image || p?.color) return true;
    if (id === 'background') return theme.backdrop?.kind === 'image';
    if (id === 'question-background') return !!theme.questionGround;
    return false;
  };
  // Color pieces always have a color (Classic's by default), so they are never missing.
  const pieces = game.themePieces.filter((p) => !p.colorOnly && !has(p.id)).map((p) => p.label);
  const mine = savedItems(game.items, theme.items);
  const items = defaultItems(game.items).filter((c, i) => !ownItemImage(c, mine[i])).map((c) => c.name);
  return [...pieces, ...items];
}
