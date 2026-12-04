import { useCallback, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useSettings } from '../settings/SettingsContext';
import PopText from './PopText';
import { PopCard, usePopCardsOpen } from '../engine/PowerUpPop';

// The one game message pop-up, every game (owner, 2026-12-04: "a universal
// popup message ... similar to other pop ups in games ... no close/ok or
// anything just click to close"). THE pop card (engine/PowerUpPop) with the
// words springing in; a tap anywhere closes it, and no text says so.
// `tone`: gold for a big moment (a strike), bad for a setback (lose a turn).
export default function GameMessage({ text, icon, gold = false, tone, onClose }: { text: string; icon?: ReactNode; gold?: boolean; tone?: 'gold' | 'bad'; onClose: () => void }) {
  const still = useSettings().settings.motion === 'still';
  return (
    <PopCard key={text} label={text} onClose={onClose} tone={tone ?? (gold ? 'gold' : undefined)}>
      {icon && <motion.span aria-hidden="true" className="relative" initial={still ? false : { scale: 0.3, rotate: -12 }} animate={{ scale: [0.3, 1.2, 1], rotate: [-12, 8, 0] }} transition={{ duration: 0.7, ease: 'easeOut' }}>{icon}</motion.span>}
      <p className="relative font-display text-3xl sm:text-4xl leading-tight m-0"><PopText text={text} /></p>
    </PopCard>
  );
}

export interface Message { id: number; text: string; icon?: ReactNode; tone?: 'gold' | 'bad'; then?: () => void }

// One message at a time, every game (owner, 2026-12-04): `say` queues a
// message; it shows once nothing else is up (no other pop card, and `hold`
// false: the game's question or prize is not on screen), and the next one
// waits until this one is tapped away. `then` runs when it is closed.
export function useGameMessages(hold = false) {
  const [queue, setQueue] = useState<Message[]>([]);
  const n = useRef(0);
  const shown = useRef(0);
  const others = usePopCardsOpen();
  const say = useCallback((text: string, opts: Omit<Message, 'id' | 'text'> = {}) => {
    setQueue((q) => [...q, { id: ++n.current, text, ...opts }]);
  }, []);
  const clear = useCallback(() => setQueue([]), []);
  const now = queue[0];
  // Our own card counts as one open card while it shows.
  const blocked = hold || (others > (now && shown.current === now.id ? 1 : 0));
  const visible = !!now && !blocked;
  shown.current = visible ? now.id : 0;
  const element = visible ? (
    <GameMessage key={now.id} text={now.text} icon={now.icon} tone={now.tone}
      onClose={() => { shown.current = 0; setQueue((q) => q.slice(1)); now.then?.(); }} />
  ) : null;
  return { say, clear, element, busy: queue.length > 0 };
}
