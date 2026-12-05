import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PopCard, PowerUpFace } from './PowerUpPop';
import ItemArt from '../theme/ItemArt';
import type { ThemeItem } from '../theme/types';
import { useSettings } from '../settings/SettingsContext';
import { playEffect } from './feedback';
import { playClip, POWER_SOUNDS } from './music';
import PlayOnMount from '../ui/motion/PlayOnMount';
import { t } from '../i18n';
import { CLASSIC, chestChoices, potionPair, wheelChoices } from './powerSpec';

// The shared power-up shows (owner, 2026-12-05 chart): the Wheel, the Prize
// Chest, the Potion and the Double Star slam look and move the same in every
// game. Each calls back with what it gave; the game plays the action.

const WEDGE = ['#fff1b8', '#ffd3e6', '#d6f5e3', '#ddd6ff', '#ffd9b3'];

// Wheel: a spinner of 3 to 5 of the game's power-ups. It spins with weight,
// slows, ticks past the last few and lands on one. A tap after it lands goes on.
export function WheelSpin({ items, onDone, rand = Math.random }: { items: ThemeItem[]; onDone: (it: ThemeItem | null) => void; rand?: () => number }) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const choices = useMemo(() => wheelChoices(items, rand), []); // eslint-disable-line react-hooks/exhaustive-deps
  const win = useMemo(() => Math.floor(rand() * Math.max(1, choices.length)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [landed, setLanded] = useState(still);
  const n = Math.max(1, choices.length), slice = 360 / n;
  // The winning wedge ends under the pointer at the top.
  // Worked out once: a new target on a re-render (a game clock ticking) would restart the spin forever.
  const jitter = useMemo(() => (rand() - 0.5) * 0.5, []); // eslint-disable-line react-hooks/exhaustive-deps
  const turn = 360 * 5 + (360 - (win * slice + slice / 2)) + jitter * slice;
  useEffect(() => { if (!choices.length) onDone(null); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (landed) playClip(POWER_SOUNDS.spinner, settings); }, [landed]); // her Wheel jingle (owner, 2026-12-05) // eslint-disable-line react-hooks/exhaustive-deps
  if (!choices.length) return null;
  const got = choices[win];
  const grad = `conic-gradient(${choices.map((_, i) => `${WEDGE[i % WEDGE.length]} ${i * slice}deg ${(i + 1) * slice}deg`).join(', ')})`;
  // PlayOnMount: shown mid-game, the page's AnimatePresence would otherwise
  // jump the spin to its end and onAnimationComplete never fires (2026-12-05).
  return (
    <PlayOnMount><PopCard label={t('pw.wheel')} onClose={() => landed && onDone(got)} dismiss={landed} rays={landed ? 'soft' : undefined}>
      <span className="relative font-display text-3xl">{landed ? got.name : t('pw.wheel')}</span>
      <span className="relative w-[min(60vw,16rem)] aspect-square">
        <span aria-hidden="true" className="absolute left-1/2 -top-3 -ml-3 z-10 w-0 h-0" style={{ borderLeft: '0.75rem solid transparent', borderRight: '0.75rem solid transparent', borderTop: '1.4rem solid var(--ink, #1d1a33)' }} />
        <motion.span className="absolute inset-0 rounded-full border-[3px] border-[var(--ink,#1d1a33)]" style={{ background: grad, boxShadow: '0 5px 0 var(--ink, #1d1a33)' }}
          initial={{ rotate: 0 }} animate={{ rotate: still ? turn : turn }} transition={still ? { duration: 0 } : { duration: 3.6, ease: [0.12, 0.7, 0.2, 1] }}
          onAnimationComplete={() => setLanded(true)}>
          {choices.map((it, i) => {
            const a = (i * slice + slice / 2) * (Math.PI / 180);
            return (
              <span key={it.id} className="absolute w-[28%] aspect-square grid place-items-center" style={{ left: `${50 + Math.sin(a) * 31 - 14}%`, top: `${50 - Math.cos(a) * 31 - 14}%`, transform: `rotate(${i * slice + slice / 2}deg)` }}>
                <ItemArt item={it} size={52} still />
              </span>
            );
          })}
        </motion.span>
        <span aria-hidden="true" className="absolute left-1/2 top-1/2 -ml-4 -mt-4 w-8 h-8 rounded-full bg-white border-[3px] border-[var(--ink,#1d1a33)]" />
      </span>
      <span className="relative font-bold text-lg min-h-[1.6em]">{landed ? t('pw.wheelGot', { name: got.name }) : t('pw.wheelSpin')}</span>
    </PopCard></PlayOnMount>
  );
}

// Prize Chest: it opens to show 3 power-ups and you choose one. The computer
// chooses by itself after a short pause.
export function ChestPick({ items, onPick, cpu = false, rand = Math.random }: { items: ThemeItem[]; onPick: (it: ThemeItem | null) => void; cpu?: boolean; rand?: () => number }) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const choices = useMemo(() => chestChoices(items, rand), []); // eslint-disable-line react-hooks/exhaustive-deps
  const done = useRef(false);
  const pick = (it: ThemeItem | null) => { if (done.current) return; done.current = true; onPick(it); };
  // Her 8-bit chest opening as it opens (owner, 2026-12-05), once, here only.
  useEffect(() => { if (!choices.length) pick(null); else playClip(POWER_SOUNDS.chest, settings); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!cpu || !choices.length) return;
    const id = window.setTimeout(() => pick(choices[Math.floor(rand() * choices.length)]), still ? 400 : 1800);
    return () => window.clearTimeout(id);
  }, [cpu]); // eslint-disable-line react-hooks/exhaustive-deps
  // Pictures sized in pixels from the screen height, so a picture never
  // grows past its box and covers a word (short laptop, 2026-12-05).
  const vh = typeof window === 'undefined' ? 900 : window.innerHeight;
  const chestPx = Math.round(Math.min(96, Math.max(56, vh * 0.1)));
  const tilePx = Math.round(Math.min(88, Math.max(52, vh * 0.095)));
  if (!choices.length) return null;
  // Her layout (owner, 2026-12-05: "make the white background larger. have a
  // prize chest icon in top center of space. then the text "Prize Chest" enter
  // to new line "Select a power up" improve the spacing of the pictures"):
  // a big card, the chest on top, the title, the line under it, then three
  // even tiles with room around each picture and its whole name.
  return (
    <PlayOnMount><PopCard label={t('pw.chest')} onClose={() => undefined} dismiss={false} go={false} wide="xl" rays="gold">
      <span className="relative grid justify-items-center gap-[clamp(0.25rem,1vh,0.5rem)]">
        <span className="grid place-items-center" style={{ width: chestPx, height: chestPx }}><ItemArt item={CLASSIC.chest} size={Math.round(chestPx * 0.85)} still={still} /></span>
        <span className="font-display text-[clamp(1.75rem,4.5vh,2.5rem)] leading-tight">{t('pw.chest')}</span>
        <span className="font-bold text-[clamp(1rem,2.4vh,1.35rem)] leading-snug">{cpu ? t('pw.chestCpu') : t('pw.chestPick')}</span>
      </span>
      <span className="relative grid grid-cols-3 gap-[clamp(0.75rem,2.5vw,1.5rem)] w-full mt-[clamp(0.5rem,2vh,1.25rem)]">
        {choices.map((it, i) => (
          <motion.button key={it.id} type="button" disabled={cpu} onClick={() => pick(it)}
            className="min-w-0 rounded-[1.25rem] border-[3px] border-border bg-[var(--paper,#fffaf0)] grid grid-rows-[auto_auto] justify-items-center content-center gap-[clamp(0.5rem,1.6vh,0.9rem)] px-3 py-[clamp(0.9rem,2.6vh,1.5rem)] disabled:cursor-default"
            style={{ boxShadow: '0 0 0 3px var(--butter), 0 4px 0 var(--color-border)' }}
            initial={still ? false : { y: 40, scale: 0.3, opacity: 0, rotate: -12 + i * 12 }} animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
            transition={still ? { duration: 0.01 } : { delay: 0.35 + i * 0.15, type: 'spring', stiffness: 220, damping: 12 }}
            whileHover={still || cpu ? undefined : { scale: 1.06 }} whileTap={still || cpu ? undefined : { scale: 0.94 }}>
            <span className="grid place-items-center" style={{ width: tilePx, height: tilePx }}><ItemArt item={it} size={Math.round(tilePx * 0.82)} still={still} /></span>
            <span className="font-bold text-[clamp(0.95rem,2.2vh,1.2rem)] leading-tight text-center text-balance">{it.name}</span>
          </motion.button>
        ))}
      </span>
    </PopCard></PlayOnMount>
  );
}

// Potion: super rare. Two good power-ups at once, shown side by side.
export function PotionShow({ potion, items, onDone, rand = Math.random }: { potion: ThemeItem; items: ThemeItem[]; onDone: (pair: ThemeItem[]) => void; rand?: () => number }) {
  const pair = useMemo(() => potionPair(items, rand), []); // eslint-disable-line react-hooks/exhaustive-deps
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  // Her heal-restore sound (owner, 2026-12-05: "use this for potion").
  useEffect(() => { playClip(POWER_SOUNDS.potion, settings); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <PlayOnMount><PopCard label={potion.name} onClose={() => onDone(pair)} rays="gold" tone="gold" wide>
      <PowerUpFace item={potion} title={potion.name} text={t('pw.potion')} />
      <span className="relative flex gap-4 justify-center">
        {pair.map((it, i) => (
          <motion.span key={it.id} className="grid justify-items-center gap-1" initial={still ? false : { scale: 0, y: -30 }} animate={{ scale: 1, y: 0 }}
            transition={still ? { duration: 0.01 } : { delay: 0.9 + i * 0.25, type: 'spring', stiffness: 240, damping: 11 }}>
            <ItemArt item={it} size={64} still={still} />
            <span className="font-bold text-sm">{it.name}</span>
          </motion.span>
        ))}
      </span>
    </PopCard></PlayOnMount>
  );
}

// Double Star slam: your XP shows, a copy slides out beside it, the two slam
// together in the middle, flash to the total, and then the score ticks up
// (the game adds the XP in onDone, so TickNumber does the ticking).
export function DoubleSlam({ xp, name, onDone }: { xp: number; name: string; onDone: () => void }) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const [stage, setStage] = useState<'apart' | 'slam' | 'sum'>(still ? 'sum' : 'apart');
  useEffect(() => {
    if (still) return;
    const a = window.setTimeout(() => setStage('slam'), 900);
    const b = window.setTimeout(() => { setStage('sum'); playEffect('win', settings); }, 1350);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const num = 'font-display text-6xl sm:text-7xl tabular-nums';
  return (
    <PopCard label={name} onClose={onDone} dismiss={stage === 'sum'} tone="gold" rays={stage === 'sum' ? 'gold' : undefined} wide>
      <span className="relative font-display text-3xl">{name}</span>
      <span className="relative h-28 w-full grid place-items-center">
        <AnimatePresence>
          {stage !== 'sum' && [-1, 1].map((side) => (
            <motion.span key={side} className={`${num} absolute`} initial={{ x: 0, opacity: side < 0 ? 1 : 0 }}
              animate={stage === 'apart' ? { x: `${side * 5}rem`, opacity: 1 } : { x: 0, opacity: 1, scale: 1.25 }} exit={{ opacity: 0 }}
              transition={stage === 'apart' ? { duration: 0.5, ease: 'easeOut' } : { duration: 0.18, ease: 'easeIn' }}>
              {xp}
            </motion.span>
          ))}
          {stage === 'sum' && (
            <motion.span key="sum" className={num} initial={still ? false : { scale: 1.8, opacity: 0 }} animate={{ scale: [1.8, 0.9, 1.08, 1], opacity: 1 }} transition={{ duration: 0.6 }}
              style={{ textShadow: '0 0 1.2rem #fff' }}>
              {xp * 2}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="relative font-bold text-lg">{t('pw.doubled', { from: xp, to: xp * 2 })}</span>
    </PopCard>
  );
}
