import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from '@phosphor-icons/react';
import { useEffect } from 'react';
import { t } from '../i18n';
import PopText from '../ui/PopText';
import { useReducedMotion } from '../ui/useReducedMotion';
import { playEffect } from '../engine/feedback';
import { useSettings } from '../settings/SettingsContext';
import { resetHomeworkTally } from '../engine/homework';

// The homework done screen (owner, 2026-12-05): the regular purple Gamify
// ground of the public pages; in the middle "You've completed your
// homework!" in Grow Year, black, all capitals, landing like the "You got
// it" words on the question screen; under it, small Inclusive Sans words
// "Have another assignment?" and a Join button back to the join page.
export default function HomeworkDonePage() {
  const reduce = useReducedMotion();
  const { settings } = useSettings();
  // The cheer plays when the game sends her here, not on a reload (a browser
  // blocks sound that no tap started).
  // The mark is cleared at once, since a reload keeps it.
  const location = useLocation();
  const navigate = useNavigate();
  const fromGame = !!(location.state as { fromGame?: boolean } | null)?.fromGame;
  useEffect(() => {
    if (fromGame) { playEffect('win', settings); navigate(location.pathname, { replace: true, state: null }); }
    resetHomeworkTally();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <main className="min-h-[calc(100dvh-4rem)] grid content-center justify-items-center gap-[clamp(1.25rem,4vh,2.5rem)] px-4 text-center">
      <h1 className="m-0 font-display uppercase text-ink leading-[1.05] text-[clamp(2.5rem,8vw,6rem)] max-w-[22ch]">
        <PopText text={t('hw.done')} />
      </h1>
      <motion.div className="grid justify-items-center gap-3" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.9 }}>
        <p className="m-0 font-body font-semibold text-lg">{t('hw.another')}</p>
        <Link to="/join" className="min-h-14 px-8 rounded-pill border-bold border-border bg-accent font-display text-2xl inline-flex items-center gap-2 no-underline text-ink" style={{ boxShadow: 'var(--shadow-sticker)' }}>
          {t('hw.join')}<ArrowRight weight="bold" size={24} />
        </Link>
      </motion.div>
    </main>
  );
}
