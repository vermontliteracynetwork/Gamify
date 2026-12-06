import { STUDENT_THEME_BUILDER } from '../config';
import { isBlockedName } from '../lib/nameFilter';
import { lobbyPickFor } from '../data/gameCodes';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, DiceFive, GearSix, SpeakerHigh, UserCircle, WifiSlash } from '@phosphor-icons/react';
import CodeBoxes from '../ui/CodeBoxes';
import { SettingsPanel } from '../settings/SettingsPanel';
import { useReducedMotion } from '../ui/useReducedMotion';
import { speak } from '../engine/feedback';
import { useSettings } from '../settings/SettingsContext';
import { data, newId } from '../data';
import { findGameCode, notOpenYet, playCloudCode, type GameCode } from '../data/gameCodes';
import { GAMES } from '../games/registry';
import { resetHomeworkTally } from '../engine/homework';
import Loading from '../ui/Loading';
import { rollName } from '../engine/nameDice';
import { setSession } from '../student/session';
import StudentPicker from '../student/StudentPicker';
import type { Classroom, Student } from '../data/types';
import { setLive } from '../live/session';
import { t } from '../i18n';
import Title from '../ui/Title';
import { ScrapbookPage } from './scrapbook/Shell';
import { gameSlug } from '../games/slug';

// The one join page (product plan): students type a code (letters only).
// A class code goes to class sign-in. A game code (a link, QR code or hosted
// game) asks students to tap their avatar and type their PIN (teacher,
// 2026-10-26), so answers land under their name in reports; a student not on
// the list plays with a silly name from the name dice. Codes in a link
// (/join/CODE) are filled in for them.
export default function JoinPage() {
  const { code: fromLink = '' } = useParams();
  const [code, setCode] = useState(fromLink.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5));
  const [wrong, setWrong] = useState(false);
  // The school network (or no internet) stops the code check: not the student's fault.
  const [unreachable, setUnreachable] = useState(false);
  const [game, setGame] = useState<GameCode | null>(null);
  const [name, setName] = useState(() => rollName());
  const [typed, setTyped] = useState('');
  // The teacher's student lists that have students, for avatar + PIN sign-in.
  const [rosters, setRosters] = useState<Classroom[]>([]);
  const [roster, setRoster] = useState<string | null>(null);
  const [guest, setGuest] = useState(false);
  // Limits on code guessing: after 5 wrong codes, wait 30 seconds.
  const misses = useRef(0);
  const [waitUntil, setWaitUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (waitUntil <= Date.now()) return; const id = window.setInterval(() => setNow(Date.now()), 500); return () => window.clearInterval(id); }, [waitUntil]);
  const waiting = waitUntil > now ? Math.ceil((waitUntil - now) / 1000) : 0;
  const navigate = useNavigate();
  const { settings } = useSettings();
  const reduce = useReducedMotion() || settings.motion === 'still';
  const [settingsOpen, setSettingsOpen] = useState(false);

  // A code is checked as soon as it has 5 letters; Go shows only for a code
  // that works (teacher, 2026-10-31). Each check counts toward the 5 tries.
  const [ready, setReady] = useState<{ code: string; go: () => Promise<void> } | null>(null);
  async function check(c: string) {
    if (waitUntil > Date.now()) return;
    const upper = c.trim().toUpperCase();
    let g: GameCode | undefined;
    try { g = await findGameCode(upper); setUnreachable(false); } catch { setUnreachable(true); return; }
    if (g) { setReady({ code: upper, go: () => openGame(g) }); return; }
    misses.current += 1;
    if (misses.current >= 5) { misses.current = 0; setWaitUntil(Date.now() + 30000); setNow(Date.now()); }
    setWrong(true); window.setTimeout(() => setWrong(false), 900);
  }
  useEffect(() => { setReady(null); if (code.length === 5) void check(code); }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  const [opensOn, setOpensOn] = useState('');
  async function openGame(g: GameCode) {
    if (g.mirror) { navigate(`/mirror/${g.code}`); return; }
    // Homework that has not started yet says when it opens (owner, 2026-12-05: a start date).
    const opens = notOpenYet(g);
    if (opens) { setOpensOn(opens); return; }
    // Homework is always for one class (owner, 2026-12-05): only that class's names.
    if (g.due && g.rosterClass) { setRosters([{ id: g.rosterClass, name: '', ownerId: '', createdAt: '' }]); setRoster(g.rosterClass); setGame(g); return; }
    const classes = await data.listClassrooms();
    const withStudents = (await Promise.all(classes.map(async (c) => ((await data.listStudents(c.id)).length ? c : null)))).filter((c): c is Classroom => !!c);
    // On a student's own device: the teacher's list from the cloud code.
    const lists = withStudents.length ? withStudents : g.rosterClass ? [{ id: g.rosterClass, name: '', ownerId: '', createdAt: '' }] : [];
    setRosters(lists);
    setRoster(lists.length === 1 ? lists[0].id : null);
    setGame(g);
  }
  // A code in a link goes straight in once it checks out.
  const fromLinkUsed = useRef(false);
  useEffect(() => { if (ready && fromLink.length === 5 && !fromLinkUsed.current && ready.code === fromLink.toUpperCase()) { fromLinkUsed.current = true; void ready.go(); } }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  function play(student?: Student) {
    if (!game) return;
    const studentId = student?.id ?? newId('guest');
    const who = student?.name ?? name;
    // The teacher's clock and score goal travel with the student (2026-10-31).
    const hw = game.homework;
    // Homework ends the way the teacher picked (owner, 2026-12-05): a time
    // starts now; an XP goal is the game's score goal.
    const limits = hw
      ? { homework: hw, ...(hw.endBy === 'time' ? { endAt: Date.now() + hw.n * 60000 } : {}), ...(hw.endBy === 'xp' ? { goal: hw.n } : {}), ...(game.themeIds?.length ? { themeIds: game.themeIds } : {}) }
      : { ...(game.endAt ? { endAt: game.endAt } : game.minutes ? { endAt: Date.now() + game.minutes * 60000 } : {}), ...(game.goal ? { goal: game.goal } : {}) };
    if (hw) resetHomeworkTally();
    // Homework is always one player (owner, 2026-12-05: "always Solo: one
    // player, or the student against the computer for 2-player games").
    const wayFor = (id: string) => (hw ? `&way=${GAMES.find((x) => x.id === id)?.modes.includes('solo') ? 'solo' : 'versus'}` : '');
    // A class lobby sends each student to their own game or choice board.
    if (game.lobby) {
      const pick = lobbyPickFor(game.lobby, studentId);
      if (pick === 'board' && game.lobby.board) {
        setSession({ classroomId: student?.classroomId ?? '', studentId, name: who, board: game.lobby.board, ...limits });
        navigate('/choose'); return;
      }
      if (pick && pick !== 'board') {
        setSession({ classroomId: student?.classroomId ?? '', studentId, name: who, gameId: pick.gameId, ...limits });
        navigate(`/games/${gameSlug(pick.gameId)}?set=${pick.setId}${wayFor(pick.gameId)}`); return;
      }
    }
    setSession({ classroomId: student?.classroomId ?? '', studentId, name: who, gameId: game.design ? 'design' : game.gameId, ...limits, ...(game.plan && { plan: game.plan }) });
    playCloudCode(game.cloud ? game.code : '');
    if (game.design) { navigate(STUDENT_THEME_BUILDER ? '/arcade/design' : '/join'); return; }
    if (game.live) { setLive({ code: game.code, pid: studentId, name: who }); navigate(`/live/${game.code}`); return; }
    const look = game.themeId ? `&theme=${game.themeId}` : '';
    if (game.versus) { navigate(`/games/${gameSlug(game.gameId)}?set=${game.setId}&versus=${game.code}${look}`); return; }
    navigate(`/games/${gameSlug(game.gameId)}?set=${game.setId}${look}${wayFor(game.gameId)}`);
  }

  // Homework that opens later (owner, 2026-12-05: start and end dates).
  if (opensOn) {
    return (
      <ScrapbookPage strength="A" footer={false} pattern="checker">
        <main className="min-h-[calc(100dvh-3.5rem)] grid content-center justify-items-center gap-4 px-4 text-center">
          <h1 className="title-bubble text-[clamp(2.25rem,7vw,4rem)] leading-tight m-0"><Title text={t('hw.notYet')} /></h1>
          <p className="font-bold text-xl m-0">{t('hw.opensOn', { date: new Date(`${opensOn}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) })}</p>
        </main>
      </ScrapbookPage>
    );
  }

  if (game && rosters.length > 0 && !guest) {
    return (
      <ScrapbookPage strength="A" footer={false} pattern="checker">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 grid gap-5">
        <h1 className="title-bubble text-4xl sm:text-5xl text-center"><Title text={t('arcade.who')} /></h1>
        {roster ? <StudentPicker classroomId={roster} onSignIn={(s) => play(s)} /> : (
          <div className="grid sm:grid-cols-2 gap-3">
            {rosters.map((c) => <button key={c.id} type="button" onClick={() => setRoster(c.id)} className="min-h-16 rounded-panel border-bold border-border bg-surface font-display text-2xl font-bold active:scale-95" style={{ boxShadow: 'var(--shadow-sticker)' }}>{c.name}</button>)}
          </div>
        )}
        {!game.due && <button type="button" onClick={() => setGuest(true)} className="justify-self-center min-h-12 px-5 rounded-pill border-std border-border bg-white font-bold inline-flex items-center gap-2"><UserCircle weight="bold" size={20} />{t('join.notOnList')}</button>}
      </main>
      </ScrapbookPage>
    );
  }

  if (game) {
    return (
      <ScrapbookPage strength="A" footer={false} pattern="checker">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-10 grid justify-items-center">
      <div className="sb-card w-full max-w-[42.5rem] p-6 sm:p-10 grid gap-5 justify-items-center text-center">
        <h1 className="title-bubble text-5xl"><Title text={t('join.nameTitle')} /></h1>
        <p className="font-bold text-lg">{t('join.nameSub')}</p>
        <motion.p key={name} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-display text-4xl" aria-live="polite">{name}</motion.p>
        <button type="button" onClick={() => setName(rollName(Math.random, [name]))} className="min-h-14 px-6 rounded-pill border-bold border-border bg-white font-bold text-lg inline-flex items-center gap-2">
          <DiceFive weight="fill" size={26} />{t('join.roll')}
        </button>
        {/* Or type a first name or nickname (owner, 2026-11-26): letters and spaces only. */}
        <label className="grid gap-1 font-bold text-lg">{t('join.typeName')}
          <input value={typed} maxLength={20} autoComplete="off" onChange={(e) => { const v = e.target.value.replace(/[^\p{L} '-]/gu, '').slice(0, 20); setTyped(v); if (v.trim() && !isBlockedName(v)) setName(v.trim()); }}
            className="min-h-14 px-4 rounded-input border-bold border-border bg-white font-display text-2xl text-center w-72 max-w-full" />
        </label>
        {/* Blocked words (owner, 2026-11-26): a rude name is never used. */}
        {typed.trim() && isBlockedName(typed) && <p className="font-bold text-lg" role="alert">{t('join.nameBlocked')}</p>}
        <button type="button" disabled={!!typed.trim() && isBlockedName(typed)} onClick={() => play()} className="min-h-16 px-10 rounded-pill border-bold border-border bg-accent font-display text-2xl inline-flex items-center gap-2" style={{ boxShadow: 'var(--shadow-sticker)' }}>
          {t('join.play')}<ArrowRight weight="bold" size={26} />
        </button>
      </div>
      </main>
      </ScrapbookPage>
    );
  }

  // The /brand Scrapbook Join mockup in strength A (owner, 2026-11-26:
  // "join =a"): one centered white card on the Cream ground holding the
  // title, the line, five big code boxes (codes are 5 letters), then a yellow
  // Go that pops in once the code works. The whole card is the clean core:
  // never taped or tilted, no stickers. A student page: the bar shows
  // the logo only and there is no footer, so there is nowhere to wander.
  const go = ready && ready.code === code ? ready : null;
  // A link joins by itself (owner, 2026-12-05: "serious note"): a loading
  // screen, then Who's Playing; the code boxes show only if the code fails.
  if (fromLink.length === 5 && !wrong && !unreachable && !waiting && code === fromLink.toUpperCase()) {
    return (
      <ScrapbookPage strength="A" footer={false} pattern="checker">
        <main className="min-h-[calc(100dvh-3.5rem)] grid content-center justify-items-center px-4">
          <Loading />
        </main>
      </ScrapbookPage>
    );
  }
  const round = 'w-10 h-10 rounded-full border-std border-border bg-white flex items-center justify-center active:scale-95 motion-safe:transition';
  return (
    <ScrapbookPage strength="A" footer={false} pattern="checker">
    <main className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-[clamp(0.75rem,3vh,2.5rem)] pb-[clamp(0.75rem,3vh,2.5rem)] grid justify-items-center content-center min-h-[calc(100dvh-3.5rem)]">
      {/* Listen and Settings sit together in the top far right corner, in the top bar (owner, 2026-11-26; the mockup). */}
      <div className="fixed top-0 right-4 sm:right-6 z-[60] h-14 flex items-center gap-2">
        <button type="button" onClick={() => speak(t('join.sub'), settings)} aria-label={t('q.listen')} className={round} style={{ boxShadow: '0 3px 0 var(--border)' }}>
          <SpeakerHigh weight="bold" size={20} />
        </button>
        <button type="button" onClick={() => setSettingsOpen(true)} aria-label={t('settings.open')} className={round} style={{ boxShadow: '0 3px 0 var(--border)' }}>
          <GearSix weight="bold" size={20} />
        </button>
      </div>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <div className="sb-card w-full max-w-[42.5rem] px-[clamp(1.25rem,4vw,2.75rem)] py-[clamp(1.25rem,4.5vh,2.75rem)] grid justify-items-center gap-[clamp(0.85rem,3vh,1.75rem)] text-center">
      <h1 className="title-bubble text-[clamp(2.5rem,10vw,5rem)] leading-none"><Title text={t('join.title')} /></h1>
      <p className="font-bold text-[clamp(1.15rem,4.5vw,1.75rem)] leading-snug">{t('join.sub')}</p>
      <CodeBoxes length={5} value={code} onChange={setCode} label={t('join.code')} masked={false} letters size="xl" shake={wrong} onEnter={() => { if (go) void go.go(); }} />
      {/* No Hear my code; Go appears only once the code works (owner 2026-11-26).
          One slot holds the message or Go, so there is no empty band and nothing jumps. */}
      <div className="min-h-16 flex items-center justify-center">
        <p className={go ? 'sr-only' : 'font-bold inline-flex items-center gap-2'} role="status" aria-live="polite">{unreachable && !go && <WifiSlash weight="bold" size={28} aria-hidden="true" />}{waiting ? t('join.tooMany', { seconds: waiting }) : unreachable ? t('join.unreachable') : wrong ? t('join.wrong') : ''}</p>
        {go && (
          <motion.button key={go.code} type="button" onClick={() => void go.go()}
            initial={reduce ? false : { scale: 0.4, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 16 }}
            className="min-h-16 px-7 sm:px-10 rounded-pill border-bold border-border bg-accent font-display text-2xl inline-flex items-center gap-2" style={{ boxShadow: 'var(--shadow-sticker)' }}>
            {t('join.go')}<ArrowRight weight="bold" size={26} />
          </motion.button>
        )}
      </div>
      </div>
    </main>
    </ScrapbookPage>
  );
}
