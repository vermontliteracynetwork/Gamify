import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useSettings } from '../settings/SettingsContext';
import { POP_IN } from '../engine/pace';
import { t } from '../i18n';
import DialogFocus from './DialogFocus';
import PopText from './PopText';
import { Doodle, PRIZE_CONFETTI, STUDIO } from '../games/game-show/studio';

// The one game message pop-up, every game (owner, 2026-12-04: "a universal
// popup message ... similar to other pop ups in games ... no close/ok or
// anything just click to close"). A paper card pops in with doodle confetti
// at its edges and the words springing in; a tap anywhere closes it, and no
// text says so. One at a time: a game queues the next until this one closes.
export default function GameMessage({ text, icon, gold = false, onClose }: { text: string; icon?: ReactNode; gold?: boolean; onClose: () => void }) {
  const still = useSettings().settings.motion === 'still';
  const at = useRef(Date.now());
  useEffect(() => { at.current = Date.now(); }, [text]);
  const close = () => { if (Date.now() - at.current > 400) onClose(); };
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4 bg-black/40 cursor-pointer" role="dialog" aria-modal="true" aria-label={text} onClick={close}>
      <DialogFocus />
      <motion.div key={text} initial={still ? false : { scale: 0.5, rotate: -6, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={POP_IN}
        className="relative px-8 py-7 grid gap-3 justify-items-center text-center w-full max-w-[28rem]"
        style={{ background: gold ? STUDIO.lemon : STUDIO.paper, border: `3px solid ${STUDIO.ink}`, borderRadius: '1.5rem', boxShadow: `0 6px 0 ${STUDIO.ink}` }}>
        {PRIZE_CONFETTI.map(([k, c, x, y, sz], n) => (
          <motion.span key={n} aria-hidden="true" className="absolute pointer-events-none" style={{ left: x, top: y }}
            initial={still ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: (n * 37) % 50 - 25 }} transition={{ delay: 0.15 + n * 0.05, type: 'spring', stiffness: 260, damping: 12 }}>
            <Doodle kind={k} color={c} size={`${sz}rem`} />
          </motion.span>
        ))}
        {icon && <motion.span aria-hidden="true" className="relative" initial={still ? false : { scale: 0.3, rotate: -12 }} animate={{ scale: [0.3, 1.2, 1], rotate: [-12, 8, 0] }} transition={{ duration: 0.7, ease: 'easeOut' }}>{icon}</motion.span>}
        <p className="relative font-display text-3xl sm:text-4xl leading-tight m-0"><PopText text={text} /></p>
        <button type="button" autoFocus onClick={(e) => { e.stopPropagation(); onClose(); }} className="sr-only">{t('tap.goOn')}</button>
      </motion.div>
    </div>
  );
}
