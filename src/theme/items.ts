import { allowedItem } from '../engine/powerUps';
import type { ItemSlotsSpec, ThemeItem } from './types';

// The power-ups a theme plays with (owner, 2026-12-05: "REMOVE CUSTOM POWER UP
// FROM ALL GAMES. the only custom will be the retexture/retheme of the designs
// for the power ups we have set as default for the game"): always the game's
// default power-ups, in Classic's order. A theme only renames and retextures
// them; what each one does, its number and its motion are always Classic's.
// Old saved themes may carry an extra (custom) power-up, a changed action or
// a default that has since been removed (owner, 2026-12-05: never two of the
// same kind): those are ignored, so they still load.
export function themeItems(spec: ItemSlotsSpec | undefined, saved: ThemeItem[] = []): ThemeItem[] {
  if (!spec) return [];
  const mine = savedItems(spec, saved);
  return defaultItems(spec).map((c, i) => {
    const image = ownItemImage(c, mine[i]);
    return { ...c, name: mine[i]?.name?.trim() ? mine[i]!.name : c.name, ...(image ? { image } : {}), ...(mine[i]?.clear !== undefined ? { clear: mine[i]!.clear } : {}), color: undefined };
  });
}

// The game's default power-ups that really come up in play.
export const defaultItems = (spec: ItemSlotsSpec | undefined): ThemeItem[] => spec?.classic.filter(allowedItem) ?? [];

// The theme's saved version of each default power-up, in the defaults' order:
// the one with the default's id (every theme saved since 2026-12-05), else
// the first unused one with the default's action (older themes), else none.
export function savedItems(spec: ItemSlotsSpec | undefined, saved: ThemeItem[] = []): (ThemeItem | undefined)[] {
  const used = new Set<ThemeItem>();
  const defaults = defaultItems(spec);
  const byId = defaults.map((c) => saved.find((it) => it?.id === c.id));
  byId.forEach((it) => it && used.add(it));
  return defaults.map((c, i) => {
    if (byId[i]) return byId[i];
    const it = saved.find((x) => x && !used.has(x) && !defaults.some((d) => d.id === x.id) && x.ability === c.ability);
    if (it) used.add(it);
    return it;
  });
}

// The theme's own picture for a default power-up, if it has one (not the
// Classic picture the default carries).
export function ownItemImage(classic: ThemeItem, mine: ThemeItem | undefined): string | undefined {
  return mine?.image && mine.image !== classic.image ? mine.image : undefined;
}
