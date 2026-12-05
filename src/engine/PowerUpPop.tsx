import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import DialogFocus from '../ui/DialogFocus';
import { AnimatePresence, motion } from 'motion/react';
import { t } from '../i18n';
import ItemArt, { kitFor } from '../theme/ItemArt';
import PopText from '../ui/PopText';
import type { ThemeItem } from '../theme/types';
import { useSettings } from '../settings/SettingsContext';
import { playEffect } from './feedback';
import { playClip, POWER_SOUNDS } from './music';
import { Doodle, type DoodleKind } from '../brand/CrayonKit';

// How many pop cards are up right now, so game messages wait their turn
// (owner, 2026-12-04: "one message at a time"). GameMessage's queue reads it.
let open = 0;
const subs = new Set<() => void>();
const ping = () => subs.forEach((f) => f());
export function usePopCardsOpen(): number {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => open, () => 0);
}

// The doodle confetti at a card's edges (Brand Kit crayon doodles):
// kind, color, left, top, size in rem.
const EDGE: [DoodleKind, string, string, string, number][] = [
  ['sparkle', '#fabe37', '-1.6rem', '8%', 2.1], ['star', '#f055a5', '96%', '6%', 1.8], ['dot', '#4ba3e8', '-1.2rem', '72%', 1],
  ['heart', '#f055a5', '97%', '70%', 1.5], ['sparkle', '#fffaf0', '46%', '-1.7rem', 1.6], ['star', '#22b04a', '-2rem', '38%', 1.4], ['dot', '#fabe37', '100%', '36%', 0.9],
];

// THE pop card, every game (owner, 2026-12-04: "dont show x or continue
// buttons. just tap screen anwhere to close"): prizes, power-ups and game
// messages all pop off the board on one paper card with doodle confetti at
// its edges. It lands with weight: it drops in small and tilted, overshoots,
// wobbles and settles. A tap anywhere closes it, and no text says so; a
// tap in the first moment does not, so the show is seen. Buttons inside it
// (pick a team, Use it / Not now) answer for themselves. `dismiss` false
// keeps it up (a team still has to be picked); `go` false drops the hidden
// keyboard Continue when the card has its own buttons. `rays`: sun rays behind it,
// for big prizes. `tone`: gold (lemon card) or bad (blush card).
export function PopCard({ label, onClose, children, tone, rays, dismiss = true, go = true, wide = false, z = 70 }: {
  label: string; onClose: () => void; children: ReactNode; tone?: 'gold' | 'bad'; rays?: 'soft' | 'strong' | 'gold'; dismiss?: boolean; go?: boolean; wide?: boolean | 'xl'; z?: number;
}) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const at = useRef(Date.now());
  useEffect(() => { open += 1; ping(); return () => { open -= 1; ping(); }; }, []);
  const close = () => { if (dismiss && Date.now() - at.current > 450) onClose(); };
  const bg = tone === 'gold' ? '#fabe37' : tone === 'bad' ? 'var(--blush, #ffd3e6)' : '#fffaf0';
  return (
    <motion.div className="fixed inset-0 grid place-items-center p-4 bg-black/45 cursor-pointer" style={{ zIndex: z }} role="dialog" aria-modal="true" aria-label={label}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0.01 : 0.35 }}
      onClick={(e) => { if ((e.target as HTMLElement).closest('button')) return; close(); }}>
      <DialogFocus onClose={dismiss ? onClose : undefined} />
      {rays && (
        <motion.div aria-hidden="true" className="absolute w-[min(90vw,44rem)] aspect-square pointer-events-none"
          initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: rays === 'soft' ? 0.55 : 0.9, scale: 1 }} transition={{ duration: still ? 0 : 0.5 }}>
          {/* The spin lives on an inner layer so the grow-in still shows. */}
          <div className={`w-full h-full rounded-full ${settings.motion === 'full' ? 'gs-rays' : ''}`}
            style={{ background: rays === 'gold' ? 'repeating-conic-gradient(from 0deg, #fabe37 0deg 8deg, #fff1b8 8deg 12deg, transparent 12deg 20deg)' : 'repeating-conic-gradient(from 0deg, #fff1b8 0deg 10deg, transparent 10deg 20deg)', WebkitMaskImage: 'radial-gradient(circle, #000 30%, transparent 70%)', maskImage: 'radial-gradient(circle, #000 30%, transparent 70%)' }} />
        </motion.div>
      )}
      <motion.div className={`pop-card relative grid gap-3 justify-items-center content-center text-center w-full ${wide === 'xl' ? 'max-w-[min(44rem,94vw)] px-[clamp(1.25rem,4vw,3rem)] pt-[clamp(1.25rem,4vh,2.75rem)] pb-[clamp(1.25rem,4vh,2.5rem)]' : wide ? 'max-w-[34rem] min-h-[18rem] px-10 pt-11 pb-10' : 'max-w-[28rem] px-8 pt-9 pb-8'}`}
        style={{ background: bg, border: '3px solid var(--ink, #1d1a33)', borderRadius: '1.5rem', boxShadow: '0 6px 0 var(--ink, #1d1a33), 0 24px 40px rgba(0,0,0,0.25)' }}
        initial={still ? { opacity: 0 } : { scale: 0.35, rotate: -9, y: 50, opacity: 0 }} animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }} exit={{ opacity: 0, scale: still ? 1 : 0.85 }}
        transition={still ? { duration: 0.01 } : { type: 'spring', stiffness: 150, damping: 10, mass: 1.05 }}>
        {EDGE.map(([k, c, x, y, sz], n) => (
          <motion.span key={n} aria-hidden="true" className="absolute pointer-events-none" style={{ left: x, top: y }}
            initial={still ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: (n * 37) % 50 - 25 }} transition={{ delay: 0.2 + n * 0.05, type: 'spring', stiffness: 260, damping: 12 }}>
            <Doodle kind={k} color={c} style={{ width: `${sz}rem`, height: `${sz}rem` }} />
          </motion.span>
        ))}
        {children}
        {dismiss && go && <button type="button" autoFocus onClick={onClose} className="sr-only">{t('tap.goOn')}</button>}
      </motion.div>
    </motion.div>
  );
}

// The sparkle burst behind a power-up's art: crayon doodles fly out from the
// middle and fade, each a little different, so no two reveals look the same.
const BURST: [DoodleKind, string][] = [['sparkle', '#fabe37'], ['star', '#f055a5'], ['dot', '#4ba3e8'], ['sparkle', '#22b04a'], ['heart', '#f055a5'], ['star', '#fabe37'], ['sparkle', '#6a45f0'], ['dot', '#ff9b28'], ['star', '#1fb5a8'], ['sparkle', '#fabe37']];
function Burst({ seed }: { seed: number }) {
  return (
    <span aria-hidden="true" className="absolute inset-0 pointer-events-none">
      {BURST.map(([k, c], i) => {
        const a = (i / BURST.length) * Math.PI * 2 + (seed % 7) * 0.3;
        const d = 6.5 + ((seed + i * 13) % 5) * 0.8;
        return (
          <motion.span key={i} className="absolute left-1/2 top-1/2 -ml-4 -mt-4 w-8 h-8"
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }} animate={{ x: `${Math.cos(a) * d}rem`, y: `${Math.sin(a) * d}rem`, scale: [0.2, 1.6, 1.1, 0.8], opacity: [0, 1, 1, 0], rotate: 160 + i * 25 }}
            transition={{ duration: 1.5, times: [0, 0.3, 0.75, 1], delay: 0.3 + (i % 3) * 0.07, ease: 'easeOut' }}>
            <Doodle kind={k} color={c} style={{ width: '100%', height: '100%' }} />
          </motion.span>
        );
      })}
    </span>
  );
}

// How each power-up's art makes its entrance (engagement audit, 2026-11-08):
// from how the item moves, then an overshoot so it lands with weight.
const ENTER: Record<string, { scale: number[]; rotate: number[]; x?: number[]; y?: number[] }> = {
  spin: { scale: [0.2, 1.3, 0.92, 1], rotate: [-540, 20, -8, 0] },
  wiggle: { scale: [0.4, 1.25, 0.95, 1], rotate: [30, -18, 10, 0], x: [-60, 10, -4, 0] },
  bob: { scale: [0.5, 1.2, 0.94, 1], rotate: [0, -10, 6, 0], y: [120, -18, 6, 0] },
  sparkle: { scale: [1.9, 0.85, 1.1, 1], rotate: [0, 12, -6, 0] },
  none: { scale: [0.3, 1.3, 0.92, 1], rotate: [-200, 15, -6, 0] },
};

// Each power-up's own sound: its kit sound when it has one (magnet, tornado,
// chest, mystery), else one of two power-up stings so it never feels canned.
const SFX = '/sounds/library/';
// The Wheel, the Potion and the Prize Chest play her clip in their own shared
// show (WheelSpin when it lands, PotionShow and ChestPick when they open), so
// a card for one of them stays quiet: one clip per power-up, never two
// (owner, 2026-12-05: "add all the music and sound effects to real games").
export const SHOW_POWERS: readonly string[] = ['spinner', 'potion', 'chest'];
export function soundFor(item: ThemeItem, seed = 0): string {
  const own = (POWER_SOUNDS as Record<string, string>)[item.ability];
  if (own) return own;
  const kit = kitFor(item);
  if (kit === 'treasure-chest') return POWER_SOUNDS.chest;
  if (kit === 'magnet') return POWER_SOUNDS.magnet;
  if (kit === 'tornado') return POWER_SOUNDS.tornado;
  if (kit === 'mystery-box') return `${SFX}mysterious/mysterious-fx-1.mp3`;
  return `${SFX}success-power-up/power-up-fx-${seed % 2 ? 2 : 1}.mp3`;
}

// Her clip for a power-up as it takes effect (a held one when it is used).
// The shows play their own, so this skips the Wheel, the Potion and the Chest.
export function playPowerSound(item: ThemeItem, settings: Parameters<typeof playClip>[1]) {
  if (SHOW_POWERS.includes(item.ability)) return;
  playClip(soundFor(item), settings);
}

// The power-up's face on THE pop card: its art bursting in with crayon
// sparkles on a lemon halo, landing with an overshoot and then wobbling while
// it waits, its name springing in letter by letter, and what it does.
export function PowerUpFace({ item, title, text, seed = 0, big = false }: { item: ThemeItem; title: string; text: string; seed?: number; big?: boolean }) {
  const still = useSettings().settings.motion === 'still';
  const enter = ENTER[item.motion] ?? ENTER.none;
  return (
    <>
      <span className="relative w-36 h-36 grid place-items-center">
        {!still && <Burst seed={seed} />}
        {/* A soft lemon halo the art lands on. */}
        <motion.span aria-hidden="true" className="absolute inset-2 rounded-full" style={{ background: 'radial-gradient(circle, #fff1b8 0%, rgba(255,241,184,0.6) 55%, transparent 72%)' }}
          initial={still ? false : { scale: 0 }} animate={{ scale: [0, 1.25, 1] }} transition={{ duration: 0.7, delay: 0.1 }} />
        <motion.span className="relative grid" initial={still ? false : { scale: enter.scale[0], rotate: enter.rotate[0], x: enter.x?.[0] ?? 0, y: enter.y?.[0] ?? 0 }}
          animate={still ? undefined : { scale: enter.scale, rotate: enter.rotate, x: enter.x ?? 0, y: enter.y ?? 0 }} transition={{ duration: 0.95, times: [0, 0.55, 0.8, 1], ease: 'easeOut' }}>
          {/* Then a little wobble while it waits, like it can't sit still. */}
          <motion.span className="grid" animate={still ? undefined : { rotate: [0, -6, 5, -3, 0], y: [0, -4, 0] }} transition={{ duration: 1.6, delay: 1, repeat: Infinity, repeatDelay: 0.9 }}>
            <ItemArt item={item} size={128} still={still} />
          </motion.span>
        </motion.span>
      </span>
      <span className={`relative font-display leading-tight ${big ? 'text-4xl sm:text-5xl' : 'text-3xl'}`}><PopText text={title} delay={0.35} /></span>
      <span className={`relative font-bold leading-snug text-balance ${big ? 'text-xl' : 'text-lg'}`}>{text}</span>
    </>
  );
}

// A power-up card (teacher, 2026-11-13; owner, 2026-12-04): THE pop card with
// the picture on top, bursting in with sparkles, then its name and a short
// line on what it does. A tap anywhere closes it (no X, no OK). `actions`
// adds buttons (the Use it / Not now choice of a held power-up); a tap
// outside them is Not now. `sound` plays the item's own sound as it lands.
export function PowerUpCard({ id, item, title, text, onClose, actions, sound = false }: { id: number | string; item: ThemeItem; title: string; text: string; onClose: () => void; actions?: ReactNode; sound?: boolean }) {
  const { settings } = useSettings();
  const seed = typeof id === 'number' ? id : id.length;
  useEffect(() => {
    if (!sound || SHOW_POWERS.includes(item.ability)) return;
    const src = soundFor(item, seed);
    if (src) playClip(src, settings); else playEffect('win', settings);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <PopCard label={title} onClose={onClose} go={!actions} rays={actions ? undefined : 'soft'}>
      <PowerUpFace item={item} title={title} text={text} seed={seed} />
      {actions && <div className="relative mt-2 flex flex-wrap gap-3 justify-center">{actions}</div>}
    </PopCard>
  );
}

// The power-up a right answer brought, as a power-up card. `onDone` runs when it is closed.
// `quiet`: the card shows it without its clip, because the clip plays when it
// is used (a held power-up) or when the game plays it.
export default function PowerUpPop({ pop, onDone }: { pop: { id: number; item: ThemeItem; text: string; quiet?: boolean } | null; onDone: () => void }) {
  return (
    <AnimatePresence>
      {pop && <PowerUpCard key={pop.id} id={pop.id} item={pop.item} title={pop.item.name} text={pop.text} onClose={onDone} sound={!pop.quiet} />}
    </AnimatePresence>
  );
}
