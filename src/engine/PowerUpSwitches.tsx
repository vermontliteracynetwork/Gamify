import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Check, X } from '@phosphor-icons/react';
import type { GameManifest } from '../games/types';
import { t } from '../i18n';
import ItemArt from '../theme/ItemArt';
import type { GameTheme } from '../theme/types';
import { themeItems } from '../theme/items';

export interface PowerCard { id: string; name: string; hint: string; art: ReactNode; on: boolean }

// Every power-up on one page as small square cards (teacher, 2026-11-01):
// tap a card to turn that power-up on or off. One element, so the setup
// pages always keep the whole set together.
export function PowerUpCards({ cards, hint, onChange }: { cards: PowerCard[]; hint: string; onChange: (id: string, on: boolean) => void }) {
  // Universal views 7 (approved 2026-11-25): white cards with a Kelly check
  // when on, dashed cream cards with an x when off, straight on the ground.
  // The cards size to the room the setup page has (width AND height), so
  // every card shows and nothing scrolls under the title, phones too
  // (two columns there).
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 800, h: 600 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const body = el.closest<HTMLElement>('[data-setup-body]');
    const measure = () => {
      const h = body ? body.clientHeight - 32 : window.innerHeight * 0.6;
      setRoom((r) => (r.w === el.clientWidth && r.h === h ? r : { w: el.clientWidth, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (body) ro.observe(body);
    return () => ro.disconnect();
  }, []);
  // Smaller cards, always all in view (teacher, 2026-12-04: "They should
  // always be visible, make them smaller. If we have more power-ups for the
  // game, the cards themselves should just be smaller ... size by pixel, but
  // then also by site"). The card is the biggest that fits the room on the
  // page in pixels, never past 12rem (the site size), with a little room to
  // spare, and more power-ups make every card smaller.
  const n = Math.max(1, cards.length);
  const rem = typeof document === 'undefined' ? 16 : parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const narrow = room.w < 500;
  const GAP = Math.round(rem * (narrow ? 0.75 : 1.1));
  const ratio = narrow ? 0.95 : 0.86;
  const maxW = rem * (n <= 4 ? 15 : n <= 6 ? 14 : n <= 8 ? 13 : 12), minW = rem * 6;
  const fits = Array.from({ length: n }, (_, k) => {
    const cols = k + 1, rows = Math.ceil(n / cols);
    const byW = (room.w - GAP * (cols - 1)) / cols;
    const byH = ((room.h * 0.92 - GAP * (rows - 1)) / rows) / ratio;
    return { cols, w: Math.min(byW, byH, maxW) };
  });
  // The biggest fit wins; a tie goes to more across (fewer rows).
  const top = Math.max(...fits.map((f) => f.w));
  const most = [...fits].reverse().find((f) => f.w >= top * 0.97) ?? fits[0];
  // Even rows (3 and 3, never 5 and 1): the fewest columns that keep that many rows.
  const rows = Math.ceil(n / most.cols);
  const best = fits[Math.ceil(n / rows) - 1] ?? most;
  const w = Math.max(minW, Math.floor(best.w));
  const h = Math.round(w * ratio);
  // Her words always show whole, never cut off with "..." (teacher,
  // 2026-11-13, 2026-11-24): after each layout, if any card's words spill
  // past it, the art and words step down together until every card fits.
  const sig = `${w}x${h}|${cards.map((c) => c.name + c.hint).join('|')}`;
  const [fit, setFit] = useState({ sig, k: 1 });
  const k = fit.sig === sig ? fit.k : 1;
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || k <= 0.5) return;
    const over = Array.from(el.querySelectorAll<HTMLElement>('[role="switch"]')).some((b) =>
      b.scrollHeight > b.clientHeight + 1 || Array.from(b.querySelectorAll<HTMLElement>('[data-fit]')).some((x) => x.scrollWidth > x.clientWidth + 1));
    if (over) setFit({ sig, k: Math.round(k * 0.92 * 1000) / 1000 });
  });
  // Bigger pictures and names (owner, 2026-12-05: "Increase the size of the
  // white icons ... the title word ... needs to be larger by a good margin").
  const art = Math.round(h * 0.42 * Math.max(0.7, k));
  const nameSize = Math.max(13, Math.min(rem * 1.6, w / 7.6) * k);
  // Never under 10 px, so the hint stays readable (WCAG 1.4.4; Quality Reviewer, 2026-12-04);
  // a card grows a little taller before its words are cut.
  const hintSize = Math.max(10, Math.min(rem * 1.1, w / 11.5) * k);
  return (
    <div ref={box} className="grid min-w-0 w-full">
      {/* No heading or line of help: the step title says Power-ups and
          the check on each card says on or off (teacher, 2026-11-16). */}
      <div role="group" aria-label={hint} className="flex flex-wrap justify-center mx-auto" style={{ gap: GAP, maxWidth: best.cols * w + (best.cols - 1) * GAP }}>
        {cards.map((c, i) => (
          <button key={c.id} type="button" role="switch" aria-checked={c.on} onClick={() => onChange(c.id, !c.on)}
            aria-label={c.hint ? `${c.name}: ${c.hint}` : c.name}
            className={`relative rounded-[1.25rem] border-[3px] border-border tile-wiggle px-2 pt-3 pb-2 overflow-hidden grid grid-rows-[auto_auto_auto] justify-items-center content-center gap-0.5 text-center motion-safe:transition-all motion-safe:active:scale-95 shrink-0 ${c.on ? 'bg-surface' : 'border-dashed bg-[#f6f0e4]'}`}
            style={{ width: w, minHeight: h, ...(c.on ? { boxShadow: '0 5px 0 var(--ink)' } : {}) }}>
            {/* Each icon wiggles on its own beat, never all in sync (owner, 2026-12-05). */}
            <span className={`grid place-items-center ${c.on ? 'pu-bob' : 'grayscale opacity-50'}`} style={{ width: art, height: art, animationDuration: `${1.55 + (i % 4) * 0.22}s`, animationDelay: `${-((i * 0.61) % 1.8)}s` }}>
              <span className="grid place-items-center overflow-hidden [&>*]:!w-full [&>*]:!h-full [&_img]:!w-full [&_img]:!h-full [&_img]:object-contain [&_svg]:!w-full [&_svg]:!h-full w-full h-full">{c.art}</span>
            </span>
            <span data-fit className="max-w-full font-bold leading-tight text-balance" style={{ fontSize: nameSize }}>{c.name}</span>
            {/* What it does, small and quiet (teacher, 2026-11-13). */}
            {/* The hint row always holds two lines, so pictures and names line up
                across a row and a two-line hint never pushes a picture to the
                edge (Quality Reviewer, 2026-12-05). "power-ups" never splits. */}
            {c.hint && <span data-fit className="max-w-full font-semibold leading-snug text-muted text-balance" style={{ fontSize: hintSize, minHeight: `${2 * 1.375}em` }}>{c.hint.replace(/-/g, '\u2011')}</span>}
            {/* On: a Kelly check in the corner. Off: an x. */}
            <span className={`absolute top-1 right-1 w-7 h-7 rounded-full border-[3px] border-border flex items-center justify-center ${c.on ? 'bg-kelly' : 'bg-surface'}`} aria-hidden="true">
              {c.on ? <Check weight="bold" size={14} /> : <X weight="bold" size={12} />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// The power-up cards for a game (modeled on Game Show's): the teacher turns
// each one on or off. `on` is the game's old all-or-nothing switch; `off`
// lists the ones turned off.
export function powerUpSwitches({ manifest, theme, on, off, change, solo = false }: {
  manifest: GameManifest; theme: GameTheme; on: boolean; off: string[]; solo?: boolean;
  change: (patch: { powerUps?: boolean; powerOff?: string[] }) => void;
}): ReactNode {
  // Bag O' Gems is simply not there in Solo (owner, 2026-12-05: "Just don't include it in solo").
  const items = themeItems(manifest.items, theme.items).filter((it) => !(solo && it.ability === 'gems'));
  if (!items.length) return null;
  const isOn = (id: string) => on && !off.includes(id);
  function set(id: string, v: boolean) {
    if (v) change(on ? { powerOff: off.filter((x) => x !== id) } : { powerUps: true, powerOff: items.filter((i) => i.id !== id).map((i) => i.id) });
    else { const next = [...new Set([...off, id])]; change({ powerOff: next, ...(next.length >= items.length ? { powerUps: false } : {}) }); }
  }
  const hint = (ability: string) => manifest.items?.abilities.find((a) => a.id === ability)?.hint ?? '';
  return (
    <PowerUpCards hint={t('pu.switchHint')} onChange={set}
      cards={items.map((it) => ({ id: it.id, name: it.name, hint: hint(it.ability), art: <ItemArt item={it} size={48} still />, on: isOn(it.id) }))} />
  );
}
