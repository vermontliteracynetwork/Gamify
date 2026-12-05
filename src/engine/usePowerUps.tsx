import { useRef, useState } from 'react';
import type { GameManifest } from '../games/types';
import { t } from '../i18n';
import type { StringKey } from '../i18n/en';
import type { GameTheme, ThemeItem } from '../theme/types';
import PowerUpPop from './PowerUpPop';
import { hintOf } from './HeldPowerUps';
import { amountOf, makeDealer } from './powerUps';
import { themeItems } from '../theme/items';

// A question-break game's power-ups: the theme's items (Classic ones when
// the theme has none), a roll after each right answer, and the pop that
// shows what came. `on` is the teacher's Power-ups switch.
// `off`: the power-ups the teacher switched off one by one (2026-11-01).
export function usePowerUps(manifest: GameManifest, theme: GameTheme, on: boolean, off: string[] = []) {
  const items = themeItems(manifest.items, theme.items).filter((it) => !off.includes(it.id));
  const [pop, setPop] = useState<{ id: number; item: ThemeItem; text: string; quiet?: boolean } | null>(null);
  const amount = (it: ThemeItem) => amountOf(it, manifest.items?.abilities.find((a) => a.id === it.ability)?.amount?.default ?? 0);
  // `later`: the item waits for the player's next turn (held power-ups,
  // teacher 2026-10-31), so the pop says when it will be ready.
  // `allow`: skip items that make no sense right now, like one that takes
  // points when nobody it would hit has any (teacher, 2026-11-01).
  // `who` and `everyone`: the player who answered and everyone playing, so
  // power-ups stay even between them (owner, 2026-11-27).
  // `quiet`: the pop shows without her clip, because it plays when the item is
  // used (a held power-up, the default with `later`) or when the game plays it.
  const dealer = useRef(makeDealer());
  function grant(later = false, allow?: (it: ThemeItem) => boolean, who?: string, everyone?: string[], quiet = later): ThemeItem | null {
    if (!on) return null;
    const it = dealer.current.deal(allow ? items.filter(allow) : items, who, everyone);
    if (it) setPop({ id: Date.now(), item: it, quiet, text: later ? t('pu.later', { role: hintOf(manifest, it) }) : t(`pu.${manifest.id}.${it.ability}` as StringKey, { n: amount(it) }) });
    return it;
  }
  return { grant, amount, element: <PowerUpPop pop={pop} onDone={() => setPop(null)} /> };
}
