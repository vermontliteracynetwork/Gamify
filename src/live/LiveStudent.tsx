import LobbyToy from './LobbyToy';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useReducedMotion } from '../ui/useReducedMotion';
import { CheckCircle, Crown, HourglassMedium, LockSimple, Pause, Prohibit, Star, Timer } from '@phosphor-icons/react';
import { t } from '../i18n';
import { buttonClasses } from '../ui/kit';
import Title from '../ui/Title';
import DialogFocus from '../ui/DialogFocus';
import { pointsOf, ranked, routeFor, SCORE_GAMES, starColor, type LivePlayer, type LiveState } from './protocol';
import { en, type StringKey } from '../i18n/en';
import { setLive, useLiveRoom } from './session';
import { SideBadge } from '../games/territory/art';
import { lookFor } from '../games/territory/logic';
import Sky from '../games/practice/Sky';
import { PAPER, skyStar, useBoxPct } from '../games/practice/SkyHud';
import { useGameTheme } from '../theme/useGameTheme';
import { useSettings } from '../settings/SettingsContext';
import { gameSlug } from '../games/slug';

// The student's waiting room for a live game: waiting to be let in, then
// waiting for the start, then straight into the game.
export default function LiveLobby() {
  const { session, state, me, closed } = useLiveRoom();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const playing = state && me?.status === 'in' && (state.phase === 'play' || state.phase === 'paused');
  useEffect(() => {
    if (!playing || !me) return;
    const r = routeFor(state, me.pid);
    navigate(`/games/${gameSlug(r.gameId)}?set=${r.setId}${r.pair ? `&pair=${r.pair.code}&seat=${r.pair.seat}` : ''}${state.themeId && r.gameId === state.gameId ? `&theme=${state.themeId}` : ''}`, { replace: true });
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps
  // Question Tracker waits in its own night sky (approved mockup, batch 7):
  // her stars around the waiting card, the game's star in the card.
  const { theme: skyTheme } = useGameTheme('question-tracker');
  const { settings } = useSettings();
  const skyRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hole = useBoxPct(skyRef, cardRef, 14);
  const sky = !!state && !!me && me.status !== 'removed' && routeFor(state, me.pid).gameId === 'question-tracker';
  const star = sky ? skyStar(skyTheme) : undefined;
  const box = `max-w-lg mx-auto px-4 grid gap-5 justify-items-center text-center ${sky ? "relative z-10 pt-[clamp(1rem,4dvh,3.5rem)] pb-4" : "pt-14 pb-16"}`;
  if (!session) return <main className={box}><p className="font-bold text-lg">{t('live.noSession')}</p><Link to="/join" className={buttonClasses('primary')}>{t('live.toJoin')}</Link></main>;
  if (closed) return <main className={box}><Prohibit weight="fill" size={64} aria-hidden="true" /><h1 className="title-bubble text-4xl"><Title text={t('live.closed')} /></h1><p className="font-bold">{t('live.closedText')}</p></main>;
  const status = !state ? 'finding' : !me ? 'finding' : me.status === 'removed' ? 'removed' : me.status === 'pending' ? 'pending' : 'in';
  return (
    <>
    {sky && (
      <div ref={skyRef} className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <Sky theme={skyTheme} filled={14} total={14} still={settings.motion === 'still'} label="" height="100%" bleed seed={5} hole={hole ?? { l: 20, t: 10, r: 80, b: 90 }} />
      </div>
    )}
    <main className={box}>
      <div ref={cardRef} className="grid gap-5 justify-items-center w-full">
      <motion.p key={session.name} initial={reduce ? false : { scale: 0.8 }} animate={{ scale: 1 }} className={`font-display text-4xl ${sky ? 'px-5 py-1 rounded-pill' : ''}`} style={sky ? { ...PAPER, borderRadius: 999 } : undefined}>{session.name}</motion.p>
      <div className="bg-surface border-bold border-border rounded-panel p-6 grid gap-3 justify-items-center w-full" style={{ boxShadow: 'var(--shadow-sticker-lg)' }} role="status" aria-live="polite">
        {status === 'in' && star ? <motion.img src={star} alt="" aria-hidden="true" className="w-24 h-24 object-contain" draggable={false} animate={reduce ? undefined : { y: [0, -6, 0], rotate: [0, 6, -4, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }} />
          : status === 'in' ? <CheckCircle weight="fill" size={64} color="#1f7a45" aria-hidden="true" /> : status === 'removed' ? <Prohibit weight="fill" size={64} aria-hidden="true" /> : (
          <motion.span animate={reduce ? undefined : { rotate: [0, 180, 180, 360] }} transition={{ repeat: Infinity, duration: 2.4 }}><HourglassMedium weight="fill" size={64} aria-hidden="true" /></motion.span>
        )}
        <h1 className="font-display text-3xl"><Title text={t(`live.${status}`)} /></h1>
        <p className="font-bold">{t(`live.${status}Text`)}{sky && status === 'in' ? ` ${t('sky.waitText')}` : ''}</p>
        {status === 'in' && state && me && state.gameId === 'territory' && state.mode === 'compete' && state.teams?.[me.pid] && (
          <p className="flex items-center gap-3 font-display text-2xl uppercase"><SideBadge side={state.teams[me.pid]} look={lookFor(me.pid, state.teams[me.pid])} size="4rem" /><Title text={t(state.teams[me.pid] === 'defender' ? 'territory.youCat' : 'territory.youMouse')} /></p>
        )}
        {status === 'in' && state && me && skyColor(state, me.pid) && (
          <p className="flex items-center gap-2 font-display text-2xl"><Star weight="fill" size={44} color={skyColor(state, me.pid)} className="drop-shadow-[0_0_1px_#000]" aria-hidden="true" />{t('live.yourColor')}</p>
        )}
      </div>
      {/* Something to play with while the class gathers (teacher, 2026-11-13). */}
      {(status === 'in' || status === 'pending') && <LobbyToy />}
      </div>
    </main>
    </>
  );
}

// Over any game while a student is in a live game: the teacher's lock with
// its message, pause, being taken out, and the podium at the end.
export function LiveOverlay() {
  const { session, state, me } = useLiveRoom();
  // The class clock ticks on every device (teacher, 2026-10-31).
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!state?.endAt?.minutes || state.phase !== 'play') return; const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, [state?.endAt?.minutes, state?.phase]);
  const navigate = useNavigate();
  const path = useLocation().pathname;
  // Play again sends everyone back to the waiting room.
  useEffect(() => { if (session && state?.phase === 'lobby' && path.startsWith('/games/')) navigate(`/live/${session.code}`, { replace: true }); }, [state?.phase, path]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { try { if (state && me) sessionStorage.setItem('gamify:live-color', skyColor(state, me.pid) ?? ''); } catch { /* this tab only */ } }, [state, me]);
  if (!session || !state || !me) return null;
  // Googler counts googly eyes, not right answers (Claudia, 2026-11-26).
  const byScore = SCORE_GAMES.includes(state.gameId);
  const pts = (p: LivePlayer) => pointsOf(p, byScore);
  const W = (key: StringKey): StringKey => (byScore && `gg.${key}` in en ? (`gg.${key}` as StringKey) : key);
  const lockMsg = state.locks[me.pid] ?? state.locks.all;
  const shell = 'fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/55';
  const panel = 'bg-surface border-heavy border-border rounded-panel p-8 grid gap-4 justify-items-center text-center max-w-lg w-full';
  if (state.phase === 'ended') {
    const top = ranked(state.players, byScore).slice(0, 3);
    const mine = ranked(state.players, byScore).findIndex((p) => p.pid === me.pid) + 1;
    return (
      <div className={shell} role="dialog" aria-modal="true" aria-label={t('live.endTitle')}>
        <DialogFocus />
        <div className={panel} style={{ boxShadow: 'var(--shadow-sticker-lg)' }}>
          <h2 className="font-display text-4xl"><Title text={t('live.endTitle')} /></h2>
          <p className="font-bold text-lg">{t(state.closedByTeacher ? 'live.closedByTeacher' : 'live.endedByTeacher')}</p>
          {state.gameId === 'territory' ? (
            <div className="grid gap-3 justify-items-center">
              <p className="font-display text-2xl uppercase"><Title text={state.mode === 'together' ? t('territory.togetherDone', { n: state.room?.caught ?? 0 }) : t(`territory.won.${!state.room || state.room.defenders === state.room.invaders ? 'tie' : state.room.defenders > state.room.invaders ? 'defender' : 'invader'}`)} /></p>
              {state.mode === 'compete' && <p className="flex items-center gap-3 font-display text-3xl"><SideBadge side="defender" size="3rem" />{state.room?.defenders ?? 0}<span className="px-2">·</span>{state.room?.invaders ?? 0}<SideBadge side="invader" look={1} size="3rem" /></p>}
            </div>
          ) : state.mode === 'together' ? (
            <p className="font-display text-2xl">{t(W('live.togetherEnd'), { right: state.players.filter((p) => p.status === 'in').reduce((n, p) => n + pts(p), 0), goal: state.goal ?? 0, mine: pts(me) })}</p>
          ) : <>
          <ol className="grid gap-2 list-none p-0 m-0 w-full">{top.map((p, i) => <li key={p.pid} className={`flex items-center gap-3 rounded-input border-std border-border p-3 font-bold text-lg ${p.pid === me.pid ? 'bg-butter' : 'bg-surface-2'}`}>{i === 0 ? <Crown weight="fill" size={26} color="var(--lemon)" aria-hidden="true" /> : <span className="w-[26px] font-display">{i + 1}</span>}<span className="flex-1 text-left">{p.name}</span><span>{t(W('live.rightCount'), { count: pts(p) })}</span></li>)}</ol>
          <p className="font-display text-2xl">{t(W('live.you'), { count: pts(me), place: mine })}</p>
          </>}
          <button type="button" autoFocus onClick={() => { setLive(null); navigate('/join'); }} className={buttonClasses('secondary', '', 'lg')}>{t('live.toJoinScreen')}</button>
        </div>
      </div>
    );
  }
  if (me.status === 'removed') {
    return <div className={shell} role="dialog" aria-modal="true" aria-label={t('live.removed')}><DialogFocus /><div className={panel}><Prohibit weight="fill" size={64} aria-hidden="true" /><h2 className="font-display text-3xl"><Title text={t('live.removed')} /></h2><p className="font-bold">{t('live.removedText')}</p></div></div>;
  }
  if (lockMsg !== undefined) {
    return <div className={shell} role="dialog" aria-modal="true" aria-label={t('live.locked')}><DialogFocus /><div className={panel} style={{ boxShadow: 'var(--shadow-sticker-lg)' }}><LockSimple weight="fill" size={64} aria-hidden="true" /><h2 className="font-display text-3xl"><Title text={t('live.locked')} /></h2>{lockMsg && <p className="font-display text-2xl" role="status">{lockMsg}</p>}</div></div>;
  }
  // While playing (teacher, 2026-10-31): Together shows the class goal
  // everyone fills; Compete shows the student's own place.
  if (state.phase === 'play' && me.status === 'in') {
    const classRight = state.players.filter((p) => p.status === 'in').reduce((n, p) => n + pts(p), 0);
    const goal = state.goal ?? Math.max(10, state.players.filter((p) => p.status === 'in').length * 10);
    const place = ranked(state.players, byScore).findIndex((p) => p.pid === me.pid) + 1;
    const left = state.endAt?.minutes && state.startedAt ? Math.max(0, Math.ceil((state.startedAt + state.endAt.minutes * 60000 - now) / 1000)) : null;
    const heads = left !== null && ((left <= 180 && left > 174) || (left <= 60 && left > 54)) ? t(left > 60 ? 'clock.three' : 'clock.one') : '';
    const clock = left !== null && <span className={`inline-flex items-center gap-1 font-display tabular-nums ${left <= 60 ? 'text-danger' : ''}`}><Timer weight="bold" size={18} aria-hidden="true" />{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>;
    return (
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 pointer-events-none" role="status" aria-live="polite">
        {state.gameId === 'territory' ? (
          <span className="inline-flex items-center gap-2 px-4 min-h-10 rounded-pill bg-surface border-bold border-border font-bold" style={{ boxShadow: 'var(--shadow-sticker)' }}>
            {state.mode === 'together' ? t('territory.goal', { n: Math.min(state.room?.caught ?? 0, goal), goal }) : t('territory.score', { cats: state.room?.defenders ?? 0, mice: state.room?.invaders ?? 0 })}{clock}
          </span>
        ) : state.mode === 'together' ? (
          <div className="grid gap-1 w-[min(22rem,80vw)] px-4 py-2 rounded-pill bg-surface border-bold border-border" style={{ boxShadow: 'var(--shadow-sticker)' }}>
            <span className="font-bold text-sm text-center flex items-center justify-center gap-3">{t(W('live.goalText'), { right: Math.min(classRight, goal), goal })}{clock}</span>
            <span className="h-3 rounded-pill bg-surface-2 border-std border-border overflow-hidden"><span className="block h-full bg-grape" style={{ width: `${Math.min(100, (classRight / goal) * 100)}%`, transition: 'width 0.5s ease-out' }} /></span>
          </div>
        ) : (
          <span className="inline-flex items-center gap-2 px-4 min-h-10 rounded-pill bg-surface border-bold border-border font-bold" style={{ boxShadow: 'var(--shadow-sticker)' }}>
            <Crown weight="fill" size={18} color="var(--lemon)" aria-hidden="true" />{t(W('live.placeNow'), { place, count: pts(me) })}{clock}
          </span>
        )}
        {heads && <p className="mt-2 text-center px-4 py-2 rounded-pill bg-butter border-bold border-border font-display text-xl" style={{ boxShadow: 'var(--shadow-sticker)' }}>{heads}</p>}
      </div>
    );
  }
  if (state.phase === 'paused') {
    return <div className={shell} role="dialog" aria-modal="true" aria-label={t('live.paused')}><DialogFocus /><div className={panel} style={{ boxShadow: 'var(--shadow-sticker-lg)' }}><Pause weight="fill" size={64} aria-hidden="true" /><h2 className="font-display text-3xl"><Title text={t('live.paused')} /></h2><p className="font-bold">{t('live.pausedText')}</p></div></div>;
  }
  return null;
}

// In Question Tracker's compete mode every student has a star color.
function skyColor(state: LiveState, pid: string): string | undefined {
  return state.gameId === 'question-tracker' && state.mode !== 'together' ? starColor(state.players, pid) : undefined;
}
export const liveStarColor = () => { try { return sessionStorage.getItem('gamify:live-color') || undefined; } catch { return undefined; } };
