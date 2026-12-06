import { useEffect, useMemo, useRef, useState } from 'react';
import HintButton from '../../engine/HintButton';
import ClassPlayOptions, { classPlayQuery, DEFAULT_CLASS_PLAY, type ClassPlay } from '../../live/ClassPlay';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'motion/react';
import { Question, Star, Trophy } from '@phosphor-icons/react';
import { LIBRARY } from '../../data/library';
import { useMySets } from '../../data/hooks';
import { playEffect } from '../../engine/feedback';
import ResultsModal from '../../engine/ResultsModal';
import { usePlayClock } from '../../engine/playClock';
import { useAsk } from '../../engine/useAsk';
import { t } from '../../i18n';
import { FullScreenButton, GameTopRow, GearButton, SettingsPanel } from '../../settings/SettingsPanel';
import CloseGameButton from '../../engine/CloseGameButton';
import { useSettings } from '../../settings/SettingsContext';
import { Slider } from '../../ui/fields';
import GameWelcome from '../GameWelcome';
import SetPicker from '../SetPicker';
import WayToPlay from '../WayToPlay';
import { useSignedIn } from '../../auth/session';
import { makeGameCode } from '../../data/gameCodes';
import type { PlayMode } from '../../data/types';
import { useNavigate } from 'react-router-dom';
import SetupWizard from '../SetupWizard';
import { questionTrackerManifest } from './manifest';
import { useSavedSetup } from '../useSavedSetup';
import { useGamePool } from '../../student/session';
import { ThemedPage, useGameTheme } from '../../theme/useGameTheme';
import { QuestionGround } from '../../engine/questionGround';

import ThemeScreen from '../ThemeScreen';
import Title from '../../ui/Title';
import Sky, { comboFx, type StarFx } from './Sky';
import { SkyBurst } from './SkyHud';
import { liveStarColor } from '../../live/LiveStudent';
import { getLive } from '../../live/session';

const SKY_GROUND = { style: {} };

function useTopStrip(live = false, phase = '') {
  // The top buttons, and the cheer pill's spot at the bottom (reviewer P235,
  // 2026-12-05: the message covered a star), so no star sits under either.
  const read = () => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const H = Math.max(1, window.innerHeight), W = Math.max(1, window.innerWidth);
    const lift = live ? 4.5 * rem : Math.max(rem, H * 0.03);
    // The cheer pill is up to about 32rem wide: keep 17rem each side of center
    // clear, or the real pill's half and a gutter when it is showing
    // (reviewer, 2026-12-06: the old 12rem let stars sit half behind it).
    const pill = document.querySelector<HTMLElement>('p[role=status] > *')?.getBoundingClientRect();
    const halfPx = Math.max(17 * rem, pill?.width ? pill.width / 2 + 0.6 * rem : 0);
    const half = Math.min(45, (halfPx / W) * 100);
    // The top keep-outs are measured from the real logo and buttons (reviewer,
    // 2026-12-06: on an upright iPad two stars sat under Full screen and
    // Report), so the open sky between them still holds stars.
    const pad = 0.6 * rem;
    const boxes: { l: number; t: number; r: number; b: number }[] = [];
    document.querySelectorAll('a, button').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || r.top > 3 * rem || r.bottom > H * 0.25) return;
      boxes.push({ l: ((r.left - pad) / W) * 100, t: 0, r: ((r.right + pad) / W) * 100, b: ((r.bottom + pad) / H) * 100 });
    });
    return [
      ...(boxes.length ? boxes : [{ l: 0, t: 0, r: 100, b: Math.min(20, ((4.25 * rem) / H) * 100) }]),
      { l: 50 - half, t: Math.max(55, 100 - ((lift + 4.75 * rem) / H) * 100), r: 50 + half, b: 100 },
    ];
  };
  const [strip, setStrip] = useState(read);
  useEffect(() => {
    const on = () => setStrip((was) => { const now = read(); return JSON.stringify(now.map((k) => [k.l, k.t, k.r, k.b].map(Math.round))) !== JSON.stringify(was.map((k) => [k.l, k.t, k.r, k.b].map(Math.round))) ? now : was; });
    window.addEventListener('resize', on);
    // Once the buttons are drawn, measure them.
    const id = window.setTimeout(on, 400);
    return () => { window.removeEventListener('resize', on); window.clearTimeout(id); };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  return strip;
}



type Phase = 'welcome' | 'theme' | 'setup' | 'play' | 'end';

// The engine's test game (development plan Stage 2) and the first simple
// Quiz: every right answer adds a star. Uses only the shared engine.
export default function QuestionTracker() {
  const { settings } = useSettings();
  const { theme, themes, playable, choose } = useGameTheme('question-tracker');
  const { teacher } = useSignedIn();
  const navigate = useNavigate();
  const [way, setWay] = useState<PlayMode>('solo');
  const [classPlay, setClassPlay] = useState<ClassPlay>(DEFAULT_CLASS_PLAY);
  async function openLive() { navigate(`/teacher/live/${(await makeGameCode('question-tracker', setId, 'live')).code}?${classPlayQuery(classPlay)}`); }
  const { value: mine = [] } = useMySets();
  const sets = useMemo(() => [...mine, ...LIBRARY], [mine]);
  const [setup, change] = useSavedSetup('question-tracker', { setId: LIBRARY[0].id, rounds: 10 });
  const setId = sets.some((s) => s.id === setup.setId) ? setup.setId : LIBRARY[0].id;
  const pool = useMemo(() => sets.filter((s) => s.id === setId).map((set) => ({ set, starred: false })), [sets, setId]);
  const game = useGamePool(pool);
  const { ask, cancel, element, missed, stats, lastRight } = useAsk({ gameId: 'question-tracker', mode: 'solo', pool: game.pool, classroomId: game.classroomId, studentId: game.studentId });
  const [phase, setPhase] = useState<Phase>('welcome');
  const [stars, setStars] = useState(0);
  const [round, setRound] = useState(0);
  const [total, setTotal] = useState(10);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [leftEarly, setLeftEarly] = useState(false);
  // A fresh sky each game, and golden stars for a streak of first-try answers.
  const [seed, setSeed] = useState(7);
  const [golden, setGolden] = useState<(StarFx | undefined)[]>([]);
  const [streakNote, setStreakNote] = useState<{ id: number; text: string; gold: boolean } | null>(null);
  // The note clears on its own (also in still motion, where no animation ends).
  useEffect(() => { if (!streakNote) return; const id = window.setTimeout(() => setStreakNote(null), 2400); return () => window.clearTimeout(id); }, [streakNote]);
  // In a class race, a student's own stars wear their color.
  const myLive = !!getLive();
  const myColor = myLive ? liveStarColor() : undefined;

  const timeUp = useRef(false);
  const clock = usePlayClock({ playing: phase === 'play', score: stars, onTimeUp: () => { timeUp.current = true; cancel(); } });
  // In a live game students go straight into play (teacher check, 2026-10-31).
  const liveStart = useRef(false);
  useEffect(() => { if (getLive() && !liveStart.current && phase === 'welcome' && game.pool.length) { liveStart.current = true; void play({ rounds: setup.rounds }); } }); // eslint-disable-line react-hooks/exhaustive-deps
  async function play(v: { rounds: number }) {
    timeUp.current = false;
    setTotal(v.rounds); setStars(0); setRound(0); setLeftEarly(false); setPhase('play');
    setSeed(1 + Math.floor(Math.random() * 100000)); setGolden([]);
    let run = 0;
    for (let r = 0; r < v.rounds; r++) {
      setRound(r + 1);
      lastRight.current = null;
      // The card names whose sky it is (the mockup's "My sky" or the student's name), no icon.
      const done = await ask({ player: getLive()?.name ?? t('sky.mySky') });
      if (timeUp.current) break;
      if (!done) { setLeftEarly(true); break; }
      // Right answers in a row earn combo stars (teacher, 2026-11-06): 3
      // glowing, 5 mega, 10 spinning, 15 shooting, 20 pulsing, 25 rainbow,
      // then again every 5. A miss starts the count over. Getting one right
      // after a miss earns a cheer too (growth counts, not only speed).
      const first = lastRight.current === 'first';
      run = first ? run + 1 : 0;
      const fx = comboFx(run);
      setGolden((g) => { const n = [...g]; n[r] = fx; return n; });
      // Every right answer gets the feedback pill (the approved mockup's
      // "Yes! A star for your sky!"); combos and comebacks say their own line.
      if (fx) { setStreakNote({ id: Date.now(), text: t(`practice.combo.${fx}`, { n: run }), gold: true }); playEffect('win', settings); }
      else if (lastRight.current === 'retry') setStreakNote({ id: Date.now(), text: t('practice.keptGoing'), gold: false });
      else if (first) setStreakNote({ id: Date.now(), text: t(getLive() ? 'sky.yesClass' : 'sky.yesSolo'), gold: true });
      setStars((s) => s + 1);
    }
    playEffect('win', settings);
    if (settings.celebrations !== 'off' && settings.motion !== 'still') {
      void confetti({ particleCount: settings.celebrations === 'big' ? 140 : 50, spread: 80, origin: { y: 0.6 }, disableForReducedMotion: true });
    }
    setPhase('end');
  }

  // Items never sit under the logo or the top buttons (the strip is about 4rem).
  const topStrip = useTopStrip(myLive, phase);
  return (
    <ThemedPage theme={theme} menu={phase !== 'play' && phase !== 'end'}>
    <main className={phase === 'play' || phase === 'end' ? '!p-0' : 'w-full px-4 sm:px-6 pt-6 pb-6'}>
      {phase !== 'play' && phase !== 'end' && <GameTopRow hint="question-tracker" onSettings={() => setSettingsOpen(true)} />}
      {clock.element}
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} context="question-tracker" />

      {phase === 'welcome' && (
        <GameWelcome game={questionTrackerManifest} onStart={() => setPhase('theme')} steps={[
          { icon: <Question weight="bold" size={22} />, text: t('practice.how1') },
          { icon: <Star weight="fill" size={22} />, text: t('practice.how2') },
          { icon: <Trophy weight="fill" size={22} />, text: t('practice.how3') },
        ]} />
      )}

      {phase === 'theme' && (
        <ThemeScreen gameName={questionTrackerManifest.name} current={theme} themes={themes} playable={playable} onChoose={choose} onBack={() => setPhase('welcome')} onNext={() => setPhase('setup')} />
      )}

      {phase === 'setup' && (
        <SetupWizard onBack={() => setPhase('theme')} onPlay={way === 'live' ? () => void openLive() : () => void play({ rounds: setup.rounds })} playLabel={way === 'live' ? t('way.openLobby') : undefined} pages={[
          // Pick the way to play first (teacher, 2026-10-31): Live opens a class lobby.
          ...(!teacher ? [] : [{ id: 'way', title: t('way.title'), content: <WayToPlay modes={['live', 'solo']} value={way} onChange={setWay} /> }]),
          ...(teacher && way === 'live' ? [{ id: 'class', title: t('live.howPlay'), content: <ClassPlayOptions value={classPlay} onChange={setClassPlay} /> }] : []),
          ...(game.assigned ? [] : [{ id: 'questions', title: t('setup.questions'), content: <SetPicker sets={sets} value={[setId]} onChange={(ids) => change({ setId: ids[0] })} /> }]),
          // Live: How the Class Plays already says when the game ends, so no
          // number of questions (teacher, 2026-11-06).
          ...(teacher && way === 'live' ? [] : [{ id: 'options', title: t('setup.options'), content: (
            <Slider label={t('practice.rounds')} hint={t('practice.roundsHint')} min={questionTrackerManifest.rounds!.min} max={questionTrackerManifest.rounds!.max} value={setup.rounds} onChange={(v) => change({ rounds: v })} />
          ) }]),
        ]} />
      )}

      {(phase === 'play' || phase === 'end') && (
        // The sky fills the whole space, the same in full screen; small controls
        // sit on top (teacher, 2026-10-31).
        <section className="relative play-fill">
          <h1 className="sr-only"><Title text={t('practice.title')} /></h1>
          <Sky theme={theme} filled={stars} total={total} still={settings.motion === 'still'} label={t('practice.stars', { count: stars })} colors={myColor ? Array.from({ length: total }, () => myColor) : undefined} height="100%" bleed seed={seed} fx={myColor ? undefined : golden} keepOut={topStrip} />
          {/* The feedback pill under the question card, on the top layer
              (approved mockup, 2026-11-24): flat, Grow Year, no star. In a
              live game it sits above the student's goal bar. */}
          <AnimatePresence>
            {streakNote && phase === 'play' && (
              <motion.p key={streakNote.id} role="status" className={`fixed inset-x-0 z-[70] pointer-events-none flex justify-center px-4 ${myLive ? 'bottom-[4.5rem]' : 'bottom-[max(1rem,3dvh)]'}`}
                initial={settings.motion === 'still' ? false : { y: 30, opacity: 0, scale: 0.7 }} animate={{ y: 0, opacity: 1, scale: [1.12, 1] }} exit={{ opacity: 0, y: 10 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              >
                <SkyBurst text={streakNote.text} gold={streakNote.gold} />
              </motion.p>
            )}
          </AnimatePresence>
          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10 [&_button]:!w-11 [&_button]:!h-11">
            {/* One order everywhere (Brand Kit, 2026-11-24): Hint, Settings, Full screen, Close. */}
            <HintButton gameId="question-tracker" />
            <GearButton small onClick={() => setSettingsOpen(true)} />
            <FullScreenButton small />
            <CloseGameButton />
          </div>
          <p className="sr-only" aria-live="polite">{phase === 'play' ? t('practice.progress', { round, total }) : ''}</p>
        </section>
      )}

      {phase === 'end' && (
        <ResultsModal title={t('practice.done', { count: stars })} missed={missed} againLabel={t('share.again')} onAgain={() => setPhase('welcome')}>
          {leftEarly && <p className="font-bold">{t('practice.leftEarly')}</p>}
          <p className="font-bold">{t('practice.score', { right: stats.right, asked: stats.asked })}</p>
        </ResultsModal>
      )}
      {/* No question background (owner, 2026-12-05): "the question tracker on the
          student screen is merely the frame background around the question". */}
      <QuestionGround.Provider value={SKY_GROUND}>{element}</QuestionGround.Provider>
    </main>
    </ThemedPage>
  );
}
