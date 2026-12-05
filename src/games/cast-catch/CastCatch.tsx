import { useEffect, useMemo, useRef, useState } from 'react';
import HintButton from '../../engine/HintButton';
import { impact } from '../../engine/impact';
import ClassPlayOptions, { classPlayQuery, DEFAULT_CLASS_PLAY, type ClassPlay } from '../../live/ClassPlay';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Fish as FishIcon, HandGrabbing, Question, Timer, Waves, X } from '@phosphor-icons/react';
import { LIBRARY } from '../../data/library';
import { useMySets } from '../../data/hooks';
import { buzz, playEffect } from '../../engine/feedback';
import { GAME_SONGS, playClip, POWER_SOUNDS, useGameMusic } from '../../engine/music';
import { playPowerSound } from '../../engine/PowerUpPop';
// The teacher's Cast and Catch sounds (2026-11-01).
const SND = '/sounds/cast-catch/';
import ResultsModal from '../../engine/ResultsModal';
import { getLive } from '../../live/session';
import { usePlayClock } from '../../engine/playClock';
import { useAsk } from '../../engine/useAsk';
import { t } from '../../i18n';
import { FullScreenButton, GameTopRow, GearButton, SettingsPanel } from '../../settings/SettingsPanel';
import CloseGameButton from '../../engine/CloseGameButton';
import { useSettings } from '../../settings/SettingsContext';
import { useGamePool } from '../../student/session';
import { pieceFill, pieceImage } from '../../theme/library';
import ItemArt from '../../theme/ItemArt';
import type { ThemeItem } from '../../theme/types';
import { ThemedPage, useGameTheme } from '../../theme/useGameTheme';
import { ChoiceRow, Slider } from '../../ui/fields';
import { powerUpSwitches } from '../../engine/PowerUpSwitches';
import GameWelcome from '../GameWelcome';
import SetPicker from '../SetPicker';
import WayToPlay from '../WayToPlay';
import { useSignedIn } from '../../auth/session';
import { makeGameCode } from '../../data/gameCodes';
import type { PlayMode } from '../../data/types';
import { useNavigate } from 'react-router-dom';
import SetupWizard from '../SetupWizard';
import ThemeScreen from '../ThemeScreen';
import { castCatchManifest } from './manifest';
import { BoatAndRod, FishArt, LakeFloor, rodTipAt, sceneBackground, Sky, SWIMMERS } from './sceneArt';
import { useSavedSetup } from '../useSavedSetup';
import { makeDealer } from '../../engine/powerUps';
import { castQuality, catchFish, catchItem, FISH, itemEffect, pointsFor, SHIELD_MS, type FishKind } from './fish';
import { WheelSpin } from '../../engine/PowerShows';
import { CLASSIC } from '../../engine/powerSpec';
import { themeItems } from '../../theme/items';


type Phase = 'welcome' | 'theme' | 'setup' | 'play' | 'end';
type Step = 'ready' | 'power' | 'casting' | 'ask' | 'wait' | 'bite' | 'reeling' | 'caught';
// A catch is a fish, or one of the theme's power-up items.
interface Catch { fish?: FishKind; item?: ThemeItem; cm: number; points: number; double?: boolean; shield?: boolean; saved?: boolean; daily?: boolean }

// Live's first game (development plan Stage 6), playable solo now:
// tap to start the cast meter, tap to stop it (the middle is best), answer
// while the bobber floats, then reel in. Better casts bring rarer fish.
export default function CastCatch() {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const { theme, themes, playable, choose } = useGameTheme('cast-catch');
  const { teacher } = useSignedIn();
  const navigate = useNavigate();
  const [way, setWay] = useState<PlayMode>('solo');
  const [classPlay, setClassPlay] = useState<ClassPlay>(DEFAULT_CLASS_PLAY);
  async function openLive() { navigate(`/teacher/live/${(await makeGameCode('cast-catch', setId, 'live')).code}?${classPlayQuery(classPlay)}`); }
  const { value: mine = [] } = useMySets();
  const sets = useMemo(() => [...mine, ...LIBRARY], [mine]);
  const [setup, change] = useSavedSetup('cast-catch', { setId: LIBRARY[0].id, minutes: 8, powerUps: true, powerOff: [] as string[], endBy: 'time' as 'time' | 'casts', casts: 10 });
  const byCasts = setup.endBy === 'casts';
  const setId = sets.some((s) => s.id === setup.setId) ? setup.setId : LIBRARY[0].id;
  const picked = useMemo(() => sets.filter((s) => s.id === setId).map((set) => ({ set, starred: false })), [sets, setId]);
  const game = useGamePool(picked);
  const { ask, cancel, asking, element, missed } = useAsk({ gameId: 'cast-catch', mode: 'solo', pool: game.pool, classroomId: game.classroomId, studentId: game.studentId });
  const [phase, setPhase] = useState<Phase>('welcome');
  useGameMusic(phase === 'play', GAME_SONGS['cast-catch'].tropical, settings); // her Tropical Cruise (owner, 2026-12-05)
  const [step, setStep] = useState<Step>('ready');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cast, setCast] = useState(0.5);
  const [catches, setCatches] = useState<Catch[]>([]);
  const [last, setLast] = useState<Catch | null>(null);
  // Catch of the day (teacher, 2026-11-13): one common or uncommon fish each game is worth triple.
  const [daily, setDaily] = useState<FishKind>(() => FISH[0]);
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const quality = useRef<0 | 1 | 2 | 3>(0);
  const dealer = useRef(makeDealer());
  const doubleNext = useRef(false);
  // The Shield (owner's chart, 2026-12-05): for 60 seconds nothing takes your XP.
  const [shieldUntil, setShieldUntil] = useState(0);
  // The Wheel spins over the catches; then you reel in the one it lands on.
  const [spin, setSpin] = useState(0);
  const raf = useRef(0);

  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const score = Math.max(0, catches.reduce((s, c) => s + c.points, 0));
  const castsLeft = Math.max(0, (setup.casts ?? 10) - catches.length);
  const shieldLeft = phase === 'play' ? Math.max(0, Math.ceil((shieldUntil - now) / 1000)) : 0;
  // The game ends when the timer runs out, or after a number of casts (teacher, 2026-11-13).
  const timeUp = phase === 'play' && (byCasts ? castsLeft === 0 : left === 0);

  useEffect(() => {
    if (phase !== 'play') return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [phase]);
  useEffect(() => { if (timeUp && step === 'ready') finish(); }, [timeUp, step]); // eslint-disable-line react-hooks/exhaustive-deps
  // Every pending timer, so none fire after the game ends (Claudia, 2026-11-01).
  const timers = useRef<number[]>([]);
  const phaseNow = useRef<Phase>('welcome');
  phaseNow.current = phase;
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(() => { if (phaseNow.current === 'play') fn(); }, ms)); };
  const pause = (ms: number) => new Promise<void>((r) => { timers.current.push(window.setTimeout(r, ms)); });
  useEffect(() => () => { cancelAnimationFrame(raf.current); timers.current.forEach((id) => window.clearTimeout(id)); }, []);
  // The fish book lasts from game to game on this device (per student).
  const bookKey = `gamify:fishbook:${game.studentId ?? 'me'}`;
  const [book, setBook] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(bookKey) ?? '[]'); } catch { return []; } });

  // In a live game the teacher already chose everything: students go
  // straight into play, no welcome or setup (teacher check, 2026-10-31).
  const liveStart = useRef(false);
  useEffect(() => { if (getLive() && !liveStart.current && phase === 'welcome' && game.pool.length) { liveStart.current = true; begin(); } }); // eslint-disable-line react-hooks/exhaustive-deps
  function begin() {
    setCatches([]); setLast(null); setStep('ready'); doubleNext.current = false; setShieldUntil(0); setSpin(0);
    const pool = FISH.filter((f) => f.rarity <= 1); setDaily(pool[Math.floor(Math.random() * pool.length)]);
    setEndsAt(Date.now() + (byCasts ? 24 * 3600000 : setup.minutes * 60000)); setNow(Date.now());
    setPhase('play');
  }
  function finish() {
    cancelAnimationFrame(raf.current);
    timers.current.forEach((id) => window.clearTimeout(id)); timers.current = [];
    phaseNow.current = 'end';
    setPhase('end');
    playEffect('win', settings);
    impact(settings);
    if (settings.celebrations !== 'off' && !still) void confetti({ particleCount: settings.celebrations === 'big' ? 140 : 50, spread: 80, origin: { y: 0.6 }, disableForReducedMotion: true });
  }  // The teacher's play clock or score goal ends the game the usual way (2026-10-31).
  const clock = usePlayClock({ playing: phase === 'play', score, onTimeUp: () => { if (asking) cancel(); else finish(); } });

  // Tap Cast and the line flies out (teacher, 2026-11-13: no power meter in
  // any game). Each cast lands somewhere a little different on the water.
  async function castNow() {
    if (step !== 'ready' || timeUp) return;
    const power = 0.3 + Math.random() * 0.6;
    quality.current = castQuality(power);
    setCast(power);
    setFlying(true);
    setStep('casting');
    playClip(`${SND}cast.mp3`, settings);
    await pause(still ? 150 : 750);
    if (phaseNow.current !== 'play') return;
    playClip(`${SND}splash.mp3`, settings, 0.7); // the bobber lands in the water
    setStep('ask');
    const ok = await ask();
    if (!ok) { finish(); return; }
    // A fish shadow swims up to the bobber (bigger for a better cast), then bites.
    const swim = still ? 500 : 1300 + Math.random() * 1000;
    setApproach({ id: Date.now(), from: Math.random() < 0.5 ? -1 : 1, ms: swim });
    setStep('wait');
    await pause(swim);
    if (phaseNow.current !== 'play') return;
    setStep('bite');
    buzz(40, settings);
    playClip(`${SND}bite-bell.mp3`, settings); // a bell rings: a fish is biting
  }
  // Reel in: the line pulls tight, the rod bends and the bobber is tugged
  // back in jerks with splashes, then the catch comes up (Golden Rule pass).
  function reel() {
    if (step !== 'bite') return;
    setStep('reeling');
    buzz(30, settings);
    if (still) { land(); return; }
    [0, 280, 560].forEach((ms) => later(() => playClip(`${SND}splash.mp3`, settings, ms ? 0.35 : 0.55), ms));
    later(land, 850);
  }
  // Every catch the teacher left on (2026-11-01), the theme's names and pictures.
  const allItems = () => themeItems(castCatchManifest.items, theme.items);
  const onItems = () => (setup.powerUps ? allItems().filter((it) => !(setup.powerOff ?? []).includes(it.id)) : []);
  function land() {
    // No catch that costs XP while there is none to lose (teacher, 2026-11-01).
    const item = catchItem(onItems().filter((it) => score > 0 || (it.ability !== 'lose' && it.ability !== 'mystery')), Math.random, dealer.current);
    // The Wheel spins first, then you reel in the catch it lands on.
    if (item?.ability === 'spinner') { setApproach(null); setStep('caught'); setSpin(Date.now()); return; }
    reelIn(item);
  }
  // What the Wheel spins over: the catches that are on, or all of them when
  // fewer than three are (a wheel holds 3 to 5).
  const wheelItems = () => { const on = onItems(); return on.filter((it) => it.ability !== 'spinner').length >= 3 ? on : allItems(); };
  function reelIn(item: ThemeItem | null) {
    const times = doubleNext.current ? 2 : 1;
    let c: Catch;
    if (item) {
      const e = itemEffect(item, Math.random, Date.now() < shieldUntil, score);
      c = { item, cm: 0, points: e.points > 0 ? e.points * times : e.points, double: e.double || undefined, shield: e.shield || undefined, saved: e.saved || undefined };
      if (e.shield) setShieldUntil(Date.now() + SHIELD_MS);
      doubleNext.current = e.double ? true : e.points > 0 ? false : doubleNext.current;
    } else {
      const { fish, cm } = catchFish(quality.current);
      const isDaily = fish.id === daily.id;
      c = { fish, cm, points: pointsFor(fish, cm) * times * (isDaily ? 3 : 1), daily: isDaily || undefined };
      doubleNext.current = false;
    }
    setCatches((cs) => [...cs, c]);
    // A kind never caught before on this device goes in the fish book: New!
    newKind.current = c.fish && !book.includes(c.fish.id) ? c.fish.id : null;
    if (newKind.current) { const nb = [...book, newKind.current]; setBook(nb); try { localStorage.setItem(bookKey, JSON.stringify(nb)); } catch { /* private window */ } }
    setLast(c);
    setApproach(null);
    setStep('caught');
    // A power-up catch (Double Star, Shield) plays her own clip; a fish or a silly catch dings.
    if (item && item.ability in POWER_SOUNDS) playPowerSound(item, settings);
    else if (c.points < 0) playEffect('miss', settings); else playClip(`${SND}catch-bell.mp3`, settings); // ding! a catch
    // The catch card stays until it is tapped (teacher, 2026-11-13).
  }

  const qualityWord = [t('cc.cast.short'), t('cc.cast.good'), t('cc.cast.great'), t('cc.cast.perfect')];
  const bobberLeft = 36 + cast * 54;
  // The boat and rod are drawn in one picture sized to the scene's width
  // (viewBox 0 -60 320 180 at 26% wide, from -8%); the rod tip, in scene %,
  // is where the line and the flying bobber start.
  const scene = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState(1.6);
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); if (r.height) setAspect(r.width / r.height); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase]);
  const closeCatch = () => { setLast(null); setStep('ready'); };
  const tipAt = rodTipAt(aspect);
  // The bobber starts at the rod tip, then (next frame) flies to where the cast lands.
  const [flying, setFlying] = useState(false);
  const newKind = useRef<string | null>(null);
  const [approach, setApproach] = useState<{ id: number; from: -1 | 1; ms: number } | null>(null);
  useEffect(() => {
    if (step !== 'casting') return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setFlying(false)));
    return () => cancelAnimationFrame(id);
  }, [step]);
  const lineOut = step === 'ask' || step === 'wait' || step === 'bite' || step === 'reeling';
  const reeling = step === 'reeling';
  // Where the bobber sits: out on the water, or pulled back toward the rod while reeling.
  const bob = reeling ? { x: bobberLeft + (tipAt.x - bobberLeft) * 0.55, y: 30 } : { x: bobberLeft, y: step === 'bite' ? 40 : 34 };
  // The fish book: kinds caught this game; a first catch of a kind says New!
  const caughtKinds = new Set(book);
  const firstOfKind = !!last?.fish && newKind.current === last.fish.id;

  return (
    <ThemedPage theme={theme} menu={phase !== 'play' && phase !== 'end'}>
    <main className={(phase === 'play' || phase === 'end') ? '!p-0' : 'w-full px-4 sm:px-6 pt-6 pb-6'}>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} context="cast-catch" />
      {clock.element}
      {(phase === 'play' || phase === 'end')
        ? <h1 className="sr-only">{castCatchManifest.name}</h1>
        : <GameTopRow hint="cast-catch" onSettings={() => setSettingsOpen(true)} />}

      {phase === 'welcome' && (
        <GameWelcome game={castCatchManifest} onStart={() => setPhase('theme')} steps={[
          { icon: <HandGrabbing weight="fill" size={22} />, text: t('cc.how1') },
          { icon: <Question weight="bold" size={22} />, text: t('cc.how2') },
          { icon: <FishIcon weight="fill" size={22} />, text: t('cc.how3') },
        ]} />
      )}
      {phase === 'theme' && <ThemeScreen gameName={castCatchManifest.name} current={theme} themes={themes} playable={playable} onChoose={choose} onBack={() => setPhase('welcome')} onNext={() => setPhase('setup')} />}
      {phase === 'setup' && (
        <SetupWizard onBack={() => setPhase('theme')} onPlay={way === 'live' ? () => void openLive() : begin} playLabel={way === 'live' ? t('way.openLobby') : undefined} pages={[
          // Pick the way to play first (teacher, 2026-10-31): Live opens a class lobby.
          ...(!teacher ? [] : [{ id: 'way', title: t('way.title'), content: <WayToPlay modes={['live', 'solo']} value={way} onChange={setWay} /> }]),
          ...(teacher && way === 'live' ? [{ id: 'class', title: t('live.howPlay'), content: <ClassPlayOptions value={classPlay} onChange={setClassPlay} /> }] : []),
          ...(game.assigned ? [] : [{ id: 'questions', title: t('setup.questions'), content: <SetPicker sets={sets} value={[setId]} onChange={(ids) => change({ setId: ids[0] })} /> }]),
          { id: 'options', title: t('setup.options'), content: (
            <>
              <ChoiceRow label={t('cc.endBy')} value={byCasts ? 'casts' : 'time'} onChange={(v) => change({ endBy: v })}
                options={[{ value: 'time', label: t('cc.endTime'), tip: t('cc.endTimeTip') }, { value: 'casts', label: t('cc.endCasts'), tip: t('cc.endCastsTip') }]} />
              {byCasts
                ? <Slider label={t('cc.casts')} hint={t('cc.castsHint')} min={3} max={30} value={setup.casts ?? 10} show={(v) => t('cc.castsValue', { count: v })} onChange={(v) => change({ casts: v })} />
                : <Slider label={t('cc.minutes')} hint={t('cc.minutesHint')} min={1} max={20} value={setup.minutes} show={(v) => t('cc.minutesValue', { count: v })} onChange={(v) => change({ minutes: v })} />}
              {powerUpSwitches({ manifest: castCatchManifest, theme, on: setup.powerUps, off: setup.powerOff ?? [], change })}
            </>
          ) },
        ]} />
      )}

      {(phase === 'play' || phase === 'end') && (
        // The game fills the whole space, the same in full screen and not;
        // small controls sit on top of the scene (teacher, 2026-10-31).
        <section className="relative play-fill">
          <div ref={scene} className="relative overflow-hidden select-none h-full" style={sceneBackground(theme)}>
            {/* The lake background is still (owner, 2026-12-04: backgrounds are never animated in any game): soft ripples and shimmer lines sit still; only the fish swim. */}
            {!theme.pieces.background?.image && <span className="absolute inset-x-0 bottom-0 top-[20%] pointer-events-none cc-water" aria-hidden="true" />}
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="absolute h-1.5 rounded-pill bg-white/45" style={{ top: `${26 + i * 16}%`, left: `${[12, 58, 30, 72][i]}%`, width: `${14 + (i % 2) * 6}%` }} aria-hidden="true" />
            ))}
            <Sky theme={theme} still />
            {/* Real fish swim by under the water at different depths and speeds (teacher, 2026-11-13). */}
            {!still && SWIMMERS.map((f, i) => (
              <span key={`f${i}`} className="absolute pointer-events-none" style={{ top: `${f.top}%`, animation: `${f.dir > 0 ? 'cc-swim-right' : 'cc-swim-left'} ${f.secs}s linear ${-f.delay}s infinite`, opacity: f.top > 70 ? 0.8 : 0.95 }} aria-hidden="true">
                <span className="block" style={{ transform: f.dir > 0 ? 'scaleX(-1)' : 'none' }}><span className="block cc-fish-wiggle" style={{ animationDelay: `${-i * 0.3}s` }}><FishArt fish={FISH[f.kind % FISH.length]} size={f.size} theme={theme} /></span></span>
              </span>
            ))}
            <LakeFloor theme={theme} still />
            <BoatAndRod theme={theme} aspect={aspect} still={still} />
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {lineOut && <motion.line x1={tipAt.x} y1={tipAt.y + (reeling ? 2 : 0)} initial={false} animate={{ x2: bob.x, y2: bob.y }} transition={{ duration: still || !reeling ? 0 : 0.8, ease: [0.5, 0, 0.3, 1] }} stroke={reeling ? '#3b2a1a' : '#000'} strokeWidth={reeling ? 2.6 : 1.5} vectorEffect="non-scaling-stroke" className={reeling && !still ? 'cc-tense' : ''} />}
            </svg>
            {/* The fish shadow swims in under the bobber, then tugs it. */}
            {approach && (step === 'wait' || step === 'bite' || reeling) && (
              <motion.span key={approach.id} aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ width: `${7 + quality.current * 2.2}%`, opacity: 0.45 }}
                initial={{ left: `${bobberLeft + approach.from * 24}%`, top: '66%' }}
                animate={reeling ? { left: `${bob.x}%`, top: `${bob.y + 6}%` } : step === 'bite' ? { left: `${bobberLeft}%`, top: '45%', rotate: [0, -8, 8, 0] } : { left: `${bobberLeft}%`, top: '46%' }}
                transition={reeling ? { duration: 0.8, ease: 'easeIn' } : step === 'bite' ? { rotate: { duration: 0.4, repeat: Infinity } } : { duration: still ? 0 : approach.ms / 1000, ease: 'easeOut' }}>
                <svg viewBox="0 0 100 50" className="w-full" style={{ transform: approach.from > 0 ? 'none' : 'scaleX(-1)' }}><path d="M78 25 L98 8 L94 25 L98 42 Z M44 5 a38 20 0 1 0 0.1 0 Z" fill="#0b2a4a" /></svg>
              </motion.span>
            )}
            {(step === 'bite' || reeling) && !still && [0, 1].map((k) => (
              <span key={`sp${k}-${step}`} aria-hidden="true" className="absolute w-14 h-5 -ml-7 -mt-1 rounded-[50%] border-std border-white/80 pointer-events-none cc-splash" style={{ left: `${bobberLeft}%`, top: '42%', animationDelay: `${k * 0.3}s` }} />
            ))}
            {(step === 'casting' || lineOut) && (
              <span className="absolute w-9 h-9 -ml-[18px] -mt-[18px]" aria-hidden="true"
                style={{ left: `${flying ? tipAt.x : bob.x}%`, top: `${flying ? tipAt.y : bob.y}%`, transition: still ? 'none' : reeling ? 'left 0.8s cubic-bezier(0.5, 0, 0.3, 1), top 0.8s cubic-bezier(0.5, 0, 0.3, 1)' : 'left 0.7s ease-out, top 0.7s cubic-bezier(0.3, -0.8, 0.7, 1)' }}>
                <span className="block w-full h-full rounded-full border-bold border-border" style={{ ...pieceFill(theme, 'bobber', '#e5635f'), animation: still || step === 'casting' ? undefined : step === 'bite' ? 'cc-bite 0.5s ease-in-out infinite' : 'cc-bob 2s ease-in-out infinite' }} />
              </span>
            )}
            <AnimatePresence>
              {last && (
                <motion.div key={catches.length} className="absolute inset-0 z-20 grid place-items-center bg-ink-night/30 cursor-pointer" onClick={closeCatch} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.div className="relative w-[min(90%,440px)] bg-surface border-heavy border-border rounded-panel px-6 pt-10 pb-6 grid gap-1.5 justify-items-center text-center"
                  style={{ boxShadow: '0 8px 0 #000, 0 24px 40px rgba(0,0,0,0.25)' }} initial={still ? false : { y: 120, scale: 0.6, rotate: -8 }} animate={{ y: 0, scale: 1, rotate: 0 }} exit={{ opacity: 0 }} role="dialog" aria-label={last.item ? last.item.name : last.fish?.name}>
                  <button type="button" onClick={(e) => { e.stopPropagation(); closeCatch(); }} aria-label={t('class.close')} className="absolute top-3 right-3 w-11 h-11 rounded-full border-bold border-border bg-surface-2 flex items-center justify-center motion-safe:hover:scale-110 motion-safe:transition-transform"><X weight="bold" size={20} /></button>
                  {last.item ? (
                    <>
                      <ItemArt item={last.item} size={180} still={still} />
                      <p className="font-display text-2xl">{t('cc.youCaughtItem', { name: last.item.name })}</p>
                      <p className="font-bold">{last.double ? t('cc.effect.double') : last.shield ? t('cc.effect.shield') : last.saved ? t('pw.shield') : last.points < 0 ? t('cc.effect.lose', { n: -last.points }) : `+${last.points} ${t('cc.pts')}`}</p>
                    </>
                  ) : last.fish && (
                    <>
                      {firstOfKind && <span className="absolute top-3 left-3 rotate-[-8deg] font-display text-lg bg-accent border-std border-border rounded-pill px-3" style={{ boxShadow: 'var(--shadow-sticker)' }}>{t('cc.new')}</span>}
                      {/* The whole fish, big and never cut off. */}
                      <span className="grid place-items-center w-full py-3 overflow-visible"><FishArt fish={last.fish} size={220} theme={theme} /></span>
                      <p className="font-display text-2xl">{t('cc.youCaught', { name: last.fish.name, cm: last.cm })}</p>
                      {last.daily && <p className="font-display text-2xl text-[#b8860b]">{t('cc.dailyCaught')}</p>}
                      <p className="font-bold">+{last.points} {t('cc.pts')} · {t(`cc.rarity.${last.fish.rarity}` as 'cc.rarity.0')}</p>
                      <p className="text-sm font-semibold">{last.fish.fact}</p>
                    </>
                  )}
                </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Top: score chips in the middle, full screen and settings on the right. */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
            {/* Catch of the day: the fish worth triple this game. */}
            {phase === 'play' && <span className="inline-flex items-center gap-1.5 bg-[#fff3b0] border-std border-border rounded-pill pl-2 pr-3 min-h-10 font-bold text-sm" style={{ boxShadow: 'var(--shadow-sticker)' }} aria-label={t('cc.daily', { name: daily.name })} title={t('cc.daily', { name: daily.name })}><FishArt fish={daily} size={36} theme={theme} />x3</span>}
            {/* The player's icon beside the scores (teacher, 2026-11-13). */}
            {/* Solo games show no player icon (teacher, 2026-11-23). */}
            <span className="inline-flex items-center gap-1.5 bg-surface border-std border-border rounded-pill px-3 min-h-10 font-display text-lg tabular-nums" style={{ boxShadow: 'var(--shadow-sticker)' }} aria-label={byCasts ? t('cc.castsLeft', { count: castsLeft }) : t('cc.timeLeft', { s: left })}>{byCasts ? <><Waves weight="bold" size={20} />{castsLeft}</> : <><Timer weight="bold" size={20} />{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</>}</span>
            <span className="inline-flex items-center gap-1.5 bg-surface border-std border-border rounded-pill px-3 min-h-10 font-display text-lg tabular-nums" style={{ boxShadow: 'var(--shadow-sticker)' }} aria-label={t('cc.points', { count: score })}>{score} {t('cc.pts')}</span>
            <span className="inline-flex items-center gap-1.5 bg-surface border-std border-border rounded-pill px-3 min-h-10 font-display text-lg" style={{ boxShadow: 'var(--shadow-sticker)' }} aria-label={t('cc.caught', { count: catches.length })}><FishIcon weight="fill" size={20} />{catches.length}</span>
          </div>
          {/* The Shield's 60 seconds count down just under the score chips. */}
          <div className="absolute top-[4.1rem] left-1/2 -translate-x-1/2 z-10 pointer-events-none">
            <AnimatePresence>
              {shieldLeft > 0 && (
                <motion.span key="shield" className="inline-flex items-center gap-1 bg-[var(--mint,#c8f0dc)] border-std border-border rounded-pill pl-1 pr-3 min-h-10 font-display text-lg tabular-nums" style={{ boxShadow: 'var(--shadow-sticker)' }}
                  role="timer" aria-label={t('cc.shieldLeft', { s: shieldLeft })} initial={still ? false : { scale: 0.2, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.2, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 14 }}>
                  <ItemArt item={allItems().find((it) => it.ability === 'shield') ?? CLASSIC.shield} size={34} still={still || shieldLeft > 10} />{shieldLeft}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10 [&_button]:!w-11 [&_button]:!h-11">
            {/* One order everywhere (Brand Kit, 2026-11-24): Hint, Settings, Full screen, Close. */}
            <HintButton gameId="cast-catch" />
            <GearButton small onClick={() => setSettingsOpen(true)} />
            <FullScreenButton small />
            <CloseGameButton />
          </div>
          {phase === 'play' && (
            <div className="absolute inset-x-0 bottom-5 grid gap-2 justify-items-center z-10 pointer-events-none [&>*]:pointer-events-auto">
              {step === 'ready' && !timeUp && <BigButton onClick={() => void castNow()} label={t('cc.cast')} pulse={!still} />}
              {step === 'casting' && <p className="font-display text-2xl px-4 py-1 rounded-pill bg-surface/90 border-std border-border" role="status">{qualityWord[quality.current]}</p>}
              {step === 'wait' && <p className="font-display text-2xl px-4 py-1 rounded-pill bg-surface/90 border-std border-border" role="status">{t('cc.waiting')}</p>}
              {step === 'bite' && <BigButton onClick={reel} label={t('cc.reel')} pulse={!still} />}
              {timeUp && step === 'ready' && <p className="font-display text-2xl px-4 py-1 rounded-pill bg-surface/90 border-std border-border">{t('cc.timeUp')}</p>}
            </div>
          )}
        </section>
      )}

      {phase === 'end' && (
        <ResultsModal winners={pieceImage(theme, 'player') ? [{ name: t('mm.you'), colorIndex: 0, art: pieceImage(theme, 'player') }] : undefined} title={t('cc.done', { count: score })} missed={missed} againLabel={t('share.again')} onAgain={() => setPhase('welcome')}>
          <p className="font-bold">{t('cc.summary', { count: catches.length })}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {catches.slice().sort((a, b) => b.points - a.points).slice(0, 6).map((c, i) => (
              <span key={i} className="grid justify-items-center text-xs font-bold">{c.item ? <ItemArt item={c.item} size={56} still /> : c.fish && <FishArt fish={c.fish} size={56} theme={theme} />}{c.item?.name ?? c.fish?.name}</span>
            ))}
          </div>
          {/* The fish book: every kind of fish, the ones caught in color. */}
          <p className="font-display text-xl">{t('cc.book', { n: caughtKinds.size, total: FISH.length })}</p>
          <div className="grid grid-cols-6 gap-1.5 justify-items-center" role="img" aria-label={t('cc.book', { n: caughtKinds.size, total: FISH.length })}>
            {FISH.map((f) => (
              <span key={f.id} title={caughtKinds.has(f.id) ? f.name : '?'} className={`w-11 h-9 rounded-input border-std border-border flex items-center justify-center ${caughtKinds.has(f.id) ? 'bg-surface' : 'bg-surface-2'}`} aria-hidden="true">
                <span style={caughtKinds.has(f.id) ? undefined : { filter: 'brightness(0) opacity(0.3)' }}><FishArt fish={f} size={30} theme={theme} /></span>
              </span>
            ))}
          </div>
        </ResultsModal>
      )}
      {/* The Wheel spins over the catches; the one it lands on comes up on the line. */}
      <AnimatePresence>
        {spin > 0 && phase === 'play' && <WheelSpin key={spin} items={wheelItems()} onDone={(got) => { setSpin(0); reelIn(got); }} />}
      </AnimatePresence>
      {element}
    </main>
    </ThemedPage>
  );
}

function BigButton({ onClick, label, pulse = false }: { onClick: () => void; label: string; pulse?: boolean }) {
  return (
    <motion.button type="button" onClick={onClick} animate={pulse ? { scale: [1, 1.06, 1] } : undefined} transition={{ duration: 0.8, repeat: Infinity }}
      className="min-h-14 px-10 rounded-pill border-bold border-border bg-accent font-display text-2xl active:scale-95" style={{ boxShadow: 'var(--shadow-sticker)' }}>
      {label}
    </motion.button>
  );
}
