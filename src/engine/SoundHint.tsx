import { useEffect, useState } from 'react';
import { SpeakerSimpleSlash } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { onSoundBlocked, soundBlocked, unblockSound } from './feedback';
import { t } from '../i18n';
import { useReducedMotion } from '../ui/useReducedMotion';

// When the device blocks sound until a tap (autoplay rules or a managed
// school device), a speaker button shows in the corner: one tap turns sound
// on, then it goes away (queue 179). Icon first for early readers. It makes
// no sound of its own (no UI sounds, queue 167).
export default function SoundHint() {
  const [on, setOn] = useState(soundBlocked());
  const reduce = useReducedMotion();
  useEffect(() => onSoundBlocked(setOn), []);
  if (!on) return null;
  return (
    <motion.button type="button" onClick={() => void unblockSound()} aria-label={t('sound.tapForSound')} data-tip={t('sound.tapForSound')}
      className="fixed left-3 bottom-3 z-50 w-14 h-14 rounded-full bg-accent border-bold border-border grid place-items-center cursor-pointer"
      style={{ boxShadow: 'var(--shadow-sticker)' }}
      initial={reduce ? false : { scale: 0.5, opacity: 0 }} animate={reduce ? { opacity: 1 } : { scale: [1, 1.08, 1], opacity: 1 }}
      transition={reduce ? undefined : { scale: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } }}>
      <SpeakerSimpleSlash weight="bold" size={28} aria-hidden="true" />
    </motion.button>
  );
}
