import ClassModeIcon from '../live/ClassModeIcon';
import { useRef, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Broadcast, CalendarCheck, CaretDown, Check, CircleNotch, Clock, Desktop, FlagCheckered, GameController, GearSix, Lightbulb, LockSimple, PaintBrush, Play, QrCode, Robot, SquaresFour, Stack, Television, User, UsersThree } from '@phosphor-icons/react';
import { canPlayGame, TIERS } from '../config';
import { data, newId } from '../data';
import { ACCURACY_MIN, makeGameCode, makeLobbyCode, type GameCode, type HomeworkEnd, type HomeworkPlan } from '../data/gameCodes';
import { ACTIVITY_SETTINGS, HOMEWORK_FIXED, settingDefaults } from '../games/activitySettings';
import { getGame } from '../games/registry';
import { XP_GAMES } from '../engine/homework';
import type { AssignmentKind, SetAssignment } from '../data/types';
import { useAsync, useMySets, useTier } from '../data/hooks';
import { LIBRARY } from '../data/library';
import { GameCover } from '../games/covers';
import { GameScene } from '../games/scenes';
import { MODE_BRIGHT, ModeDot, shownModes } from '../games/ModeBadge';
import { GAMES } from '../games/registry';
import { Toggle } from '../ui/fields';
import SetPicker from '../games/SetPicker';
import { t } from '../i18n';
import type { StringKey } from '../i18n/en';
import { UpgradeButton } from '../billing/Upgrade';
import { Button, PageHeader, Panel } from '../ui/kit';
import TeacherNav from '../ui/TeacherNav';
import Title from '../ui/Title';
import { Choices, CodeBox } from './HostDialog';
import { themesFor } from '../theme/library';
import { useMadeThemes } from '../theme/made';
import type { GameTheme } from '../theme/types';
import { gameSlug } from '../games/slug';

// Create an Activity (owner, 2026-11-30; the procedure is written down in
// docs/create-activity.md). One question at a time, and only the choices that
// can actually happen:
//   1 When  - right now in class, or homework between a start and an end date
//   2 Game  - one game, or (Pro, with a class) a choice board of several;
//             skipped when the teacher came from a game card (?game=)
//   3 Theme - the look; homework on Pro can offer students a few themes,
//             a choice board picks one theme for each game
//   4 Questions
//   5 Who   - anyone with the code, or one of their classes (homework: a class only)
//   6 How   - only the ways this game plays, and only the ways that work
//             without a class when no class was picked; locked plan ways show a lock
//   7 Start - a list of everything picked, then the button or the code
type When = 'now' | 'homework';
// No "a set for each student" way (owner, 2026-12-05: "remove the sets assigned
// per student's logic entirely"); a choice board is the only way students get
// different games.
type How = 'screen' | 'here' | 'lobby' | 'code';
const HOWS: { id: How; icon: typeof Play; mode: 'share' | 'live' | 'solo' }[] = [
  { id: 'screen', icon: Television, mode: 'share' },
  // Solo right here, on the device the activity is made on (owner, 2026-11-30).
  { id: 'here', icon: User, mode: 'solo' },
  { id: 'lobby', icon: Broadcast, mode: 'live' },
  { id: 'code', icon: User, mode: 'solo' },
];
type Step = 'when' | 'game' | 'theme' | 'set' | 'who' | 'how' | 'go';
const MAX_THEMES = 10;

export default function ActivityPage() {
  const tier = useTier();
  const lim = TIERS[tier];
  const navigate = useNavigate();
  const [query] = useSearchParams();
  // From a game card, the activity is that one game (owner, 2026-11-30).
  const fixed = GAMES.find((g) => g.id === query.get('game'));
  const steps: Step[] = fixed ? ['when', 'theme', 'set', 'who', 'how', 'go'] : ['when', 'game', 'theme', 'set', 'who', 'how', 'go'];
  const { value: classes = [] } = useAsync(() => data.listClassrooms());
  const { value: mine = [] } = useMySets();
  const { themes: made } = useMadeThemes();
  const sets = [...mine, ...LIBRARY];
  // Choices already made where she came from (Play or share, a class page)
  // show as done, and she starts at the first step not made yet (2026-12-06).
  const given = new Set<Step>([...(query.get('when') === 'homework' ? ['when' as const] : []), ...(query.get('set') ? ['set' as const] : []), ...(query.get('class') ? ['who' as const] : [])]);
  const [at, setAt] = useState(() => { const i = steps.findIndex((s) => s !== 'game' && !given.has(s)); return given.has('when') && i > 0 ? i : 0; });
  const step = steps[at];
  // Homework from Play or share opens here with ?when=homework (owner, 2026-12-05).
  const [when, setWhen] = useState<When | ''>(() => (query.get('when') === 'homework' ? 'homework' : ''));
  const [classId, setClassId] = useState(() => query.get('class') ?? '');
  // Right here (owner, 2026-11-30: "easy to set up a game for immediate play on the device you are set up on"): no code, no class.
  const [here, setHere] = useState(false);
  const [gameId, setGameId] = useState(fixed?.id ?? '');
  const [boardOn, setBoardOn] = useState(false);
  const [board, setBoard] = useState<string[]>([]);
  // One theme per game; several for one game when homework offers a choice.
  const [themeFor, setThemeFor] = useState<Record<string, string[]>>({});
  const [how, setHow] = useState<How | ''>('');
  const [teams, setTeams] = useState<'teacher' | 'random' | 'class'>('teacher');
  const [together, setTogether] = useState<'compete' | 'together'>('compete');
  const [setId, setSetId] = useState<string[]>(() => (query.get('set') ? [query.get('set')!] : []));
  const [minutes, setMinutes] = useState(0);
  const [goal, setGoal] = useState(0);
  const [code, setCode] = useState<GameCode | null>(null);
  // The link is made once (owner, 2026-12-05: pressing twice made 2 codes);
  // a small loading animation shows while it is made.
  const [making, setMaking] = useState(false);
  const makingRef = useRef(false);
  const [status, setStatus] = useState('');
  const today = new Date().toLocaleDateString('en-CA');
  const days = lim.homeworkDaysAhead;
  const lastDue = Number.isFinite(days) ? new Date(Date.now() + days * 86400000).toLocaleDateString('en-CA') : undefined;
  // Homework has a start date and an end date (owner, 2026-12-05: "don't say due").
  const [starts, setStarts] = useState(today);
  const [due, setDue] = useState(() => new Date(Date.now() + 7 * 86400000).toLocaleDateString('en-CA'));
  // How homework ends, picked in a drop-down (owner, 2026-12-05).
  const [endBy, setEndBy] = useState<HomeworkEnd>('questions');
  const [endN, setEndN] = useState<Partial<Record<HomeworkEnd, number>>>({});
  // Additional settings (owner, 2026-12-05): defaults first, the rest behind a button.
  const [more, setMore] = useState(false);
  const [cpuLevel, setCpuLevel] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [powerOff, setPowerOff] = useState<Record<string, string[]>>({});
  const [gameSettings, setGameSettings] = useState<Record<string, Record<string, unknown>>>({});

  const game = GAMES.find((g) => g.id === gameId);
  const set = sets.find((s) => s.id === setId[0]);
  const homework = when === 'homework';
  const pro = tier === 'pro';
  const hasClasses = lim.hasClasses && classes.length > 0;
  // A choice board and a game for each student take games a student can play alone.
  const ownDevice = (g: (typeof GAMES)[number]) => g.modes.includes('solo') || g.modes.includes('versus');
  // Choice boards: Pro, with a class to send them to.
  const boardAllowed = pro && hasClasses;
  const isBoard = boardOn && boardAllowed;
  const gameIds = isBoard ? board : game ? [game.id] : [];
  // Homework is always for a class (owner, 2026-12-05: "homework must have class; that cant be anyone with link").
  const needsClassNow = isBoard || homework;
  // How: only the ways this game plays, and never a class-only way without a class.
  const planFor = (id: How): string | null => (id === 'lobby' && !lim.liveMode ? 'Plus' : null);
  const hows = HOWS.filter((h) => !!game && (h.id === 'here' ? ownDevice(game) : game.modes.includes(h.mode)) && (!here || h.id === 'screen' || h.id === 'here'));
  const themeIdsFor = (id: string) => themeFor[id] ?? [];
  const themeName = (id: string) => themesFor(id, made).find((th) => th.id === themeIdsFor(id)[0])?.name ?? 'Classic';
  // How homework ends: the choices this activity can use ("reach a game XP"
  // only in games that count XP), and each choice's number.
  const endChoices: HomeworkEnd[] = ['questions', 'accuracy', 'time', ...(gameIds.length && gameIds.every((id) => XP_GAMES.includes(id)) ? ['xp' as const] : [])];
  const endDefault: Record<HomeworkEnd, number> = { questions: set?.questions.length ?? 10, accuracy: 80, time: 15, xp: 500 };
  const endValue = endN[endBy] ?? endDefault[endBy];
  const hasCpu = gameIds.some((id) => GAMES.find((g) => g.id === id)?.modes.includes('versus'));
  const itemsOf = (id: string) => getGame(id)?.items?.classic ?? [];
  const settingsFor = (id: string) => ({ ...settingDefaults(id), ...gameSettings[id] });

  const ready: Record<Step, boolean> = {
    when: !!when && (when !== 'homework' || lim.homework),
    game: isBoard ? board.length > 1 : !!game,
    theme: true,
    set: !!set,
    who: !needsClassNow || !!classId,
    how: homework || isBoard || (!!how && hows.some((h) => h.id === how) && !planFor(how as How)),
    go: true,
  };

  async function finish() {
    // One press, one code: a second press while it is made does nothing.
    if (!set || !gameIds.length || code || makingRef.current) return;
    makingRef.current = true;
    setMaking(true);
    try { await make(); } finally { makingRef.current = false; setMaking(false); }
  }
  async function make() {
    if (!set || !gameIds.length) return;
    const shared = isBoard;
    // Every game setting, the computer level and the power-ups go with the
    // activity (owner, 2026-12-05), so students never set them.
    const powerOffFor = (id: string) => powerOff[id] ?? [];
    const hwPlan: HomeworkPlan | undefined = homework ? {
      endBy, n: endValue, cpuLevel, ...(gameIds.length === 1 && powerOffFor(gameIds[0]).length ? { powerOff: powerOffFor(gameIds[0]) } : {}),
      settings: Object.fromEntries(gameIds.map((id) => [id, { ...settingsFor(id), ...HOMEWORK_FIXED[id], ...(powerOffFor(id).length ? { powerOff: powerOffFor(id), ...(powerOffFor(id).length >= itemsOf(id).length ? { powerUps: false } : {}) } : {}) }])),
    } : undefined;
    const limits = homework
      ? { homework: hwPlan, starts, rosterClass: classId }
      : { ...(minutes ? (shared ? { endAt: Date.now() + minutes * 60000 } : { minutes }) : {}), ...(goal ? { goal } : {}) };
    const themes = Object.fromEntries(gameIds.map((id) => [id, themeIdsFor(id)[0]]).filter(([, v]) => v)) as Record<string, string>;
    // Everything a class plays later is kept in the class's Homework tab
    // (owner, 2026-11-30), with its code, so the link always has a home.
    const keep = (kind: AssignmentKind, made: GameCode, extra: Partial<SetAssignment> = {}) => classId
      ? data.saveAssignment({ id: newId('asg'), classroomId: classId, setId: set.id, starred: false, kind, code: made.code, createdAt: new Date().toISOString(), ...(homework ? { startsOn: starts, endsOn: due } : {}), ...extra })
      : Promise.resolve();
    if (isBoard) {
      const made = await makeLobbyCode({ classId, plan: {}, board: { gameIds: board, setId: set.id, ...(Object.keys(themes).length ? { themes } : {}) } }, { ...limits, ...(homework ? { due } : {}) });
      await keep(homework ? 'homework' : 'board', made, { gameIds: board, themeIds: Object.values(themes).length ? Object.values(themes) : undefined });
      setCode(made);
      return;
    }
    if (!game) return;
    const themeId = themes[game.id];
    if (homework) {
      const offered = themeIdsFor(game.id);
      const made2 = await makeGameCode(game.id, set.id, 'play', due, { ...limits, ...(offered.length === 1 ? { themeId } : {}), ...(offered.length > 1 ? { themeIds: offered } : {}) });
      await keep('homework', made2, { gameId: game.id, ...(offered.length ? { themeIds: offered } : {}) });
      setCode(made2);
      return;
    }
    // On this device the game reads the teacher's Additional settings from
    // its saved setup, the same place its own setup pages save them.
    if (how === 'here' || how === 'screen') {
      const touched = gameSettings[game.id] || powerOff[game.id];
      if (touched) {
        const saved = (await data.getSetting<Record<string, unknown>>(`setup:${game.id}`)) ?? {};
        const off = powerOff[game.id] ?? [];
        await data.setSetting(`setup:${game.id}`, { ...saved, ...gameSettings[game.id], ...(powerOff[game.id] ? { powerOff: off, powerUps: off.length < itemsOf(game.id).length } : {}) });
      }
    }
    if (how === 'here') { navigate(`/games/${gameSlug(game.id)}?from=activity&set=${set.id}&way=${game.modes.includes('solo') ? 'solo' : 'versus'}${themeId ? `&theme=${themeId}` : ''}`); return; }
    if (how === 'screen') { navigate(`/games/${gameSlug(game.id)}?from=activity&set=${set.id}&teams=${teams}${themeId ? `&theme=${themeId}` : ''}`); return; }
    if (how === 'lobby') { navigate(`/teacher/live/${(await makeGameCode(game.id, set.id, 'live', undefined, themeId ? { themeId } : {})).code}?mode=${together}${themeId ? `&theme=${themeId}` : ''}`); return; }
    const made = await makeGameCode(game.id, set.id, 'play', undefined, { ...limits, ...(themeId ? { themeId } : {}) });
    await keep('code', made, { gameId: game.id, ...(themeId ? { themeIds: [themeId] } : {}) });
    setCode(made);
  }

  const card = (on: boolean) => `rounded-input border-bold text-left bg-surface ${on ? 'border-border ring-4 ring-border ring-offset-4 ring-offset-paper' : 'border-border-soft'}`;
  const className = classes.find((c) => c.id === classId)?.name;
  const howLabel = homework ? t('activity.how.homework') : isBoard ? t('activity.how.board') : how ? t(`activity.how.${how}`) : '';
  const summary: Record<Step, string> = {
    when: when ? t(`activity.when.${when}`) : '',
    game: isBoard ? board.map((id) => GAMES.find((g) => g.id === id)?.name).join(', ') : game?.name ?? '',
    theme: gameIds.length ? gameIds.map((id) => (themeIdsFor(id).length > 1 ? t('activity.theme.count', { n: themeIdsFor(id).length }) : themeName(id))).join(', ') : '',
    set: set ? `${(set.name || t('sets.untitled')).replace(/^Example:\s*/i, '')}, ${t('activity.questions', { count: set.questions.length })}` : '',
    who: here && !homework ? t('activity.here') : className ?? t('activity.anyone'),
    how: howLabel,
    go: '',
  };
  const goTo = (i: number) => { setAt(i); setCode(null); };
  const GoIcon = homework ? CalendarCheck : how === 'screen' || how === 'here' ? Play : how === 'lobby' ? Broadcast : QrCode;
  const goKey = homework ? 'homework' : isBoard ? 'board' : how || 'code';
  const showTimer = !homework && (isBoard || how === 'code');
  // Game settings and power-ups reach the game on homework (with the code) and on this device (its saved setup).
  const canSet = homework || (!isBoard && (how === 'here' || how === 'screen'));
  const dateLong = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const endText = endBy === 'questions' ? t('hw.end.questionsN', { count: endValue }) : endBy === 'accuracy' ? t('hw.end.accuracyN', { n: endValue }) : endBy === 'time' ? t('activity.minutes', { count: endValue }) : t('hw.end.xpN', { n: endValue });

  // The preview list on Start (owner, 2026-11-30): every setting, with its icon.
  const preview: { icon: typeof Play; label: string; value: string }[] = [
    { icon: Clock, label: t('activity.step.when'), value: summary.when },
    { icon: GameController, label: t(isBoard ? 'activity.row.games' : 'activity.step.game'), value: summary.game },
    { icon: PaintBrush, label: t('activity.step.theme'), value: summary.theme },
    { icon: Stack, label: t('activity.step.set'), value: summary.set },
    { icon: UsersThree, label: t('activity.step.who'), value: summary.who },
    { icon: homework ? CalendarCheck : Television, label: t('activity.step.how'), value: howLabel },
    ...(how === 'screen' && !homework ? [{ icon: UsersThree, label: t('host.teams'), value: t(`host.teams.${teams}`) }] : []),
    ...(how === 'lobby' && !homework ? [{ icon: Broadcast, label: t('live.howPlay'), value: t(`live.mode.${together}`) }] : []),
    ...(homework ? [{ icon: CalendarCheck, label: t('hw.starts'), value: dateLong(starts) }, { icon: CalendarCheck, label: t('hw.ends'), value: dateLong(due) }, { icon: FlagCheckered, label: t('hw.endBy'), value: endText }] : []),
    ...(showTimer ? [{ icon: Clock, label: t(isBoard ? 'activity.endsIn' : 'activity.playFor'), value: minutes ? t('activity.minutes', { count: minutes }) : t('activity.noLimit') }] : []),
    ...(goal && !homework ? [{ icon: FlagCheckered, label: t('activity.goal'), value: t('activity.opt.goal', { n: goal }) }] : []),
    ...(hasCpu && homework ? [{ icon: Robot, label: t('teams.level'), value: t(`opt.${cpuLevel}`) }] : []),
  ].filter((r) => r.value);
  const tips = [
    ...(!homework && (how === 'lobby' || how === 'screen') ? [t('activity.tip.extend')] : []),
    t(homework ? 'activity.tip.due' : how === 'lobby' || how === 'screen' ? 'activity.tip.end' : 'activity.tip.code'),
    ...(how === 'screen' && !homework ? [t('activity.tip.callouts')] : []),
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-8">
      <TeacherNav startOpen={false} />
      <PageHeader title={fixed ? t('activity.titleFor', { game: fixed.name }) : t('activity.title')} />
      <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] items-start">
        <Panel className="grid gap-3 content-start order-last lg:order-none !p-4">
          <h2 className="font-heading font-bold text-base m-0">{t('activity.choices')}</h2>
          <ol className="list-none m-0 p-0 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {steps.slice(0, -1).map((s, i) => {
              const done = (i < at || (given.has(s) && i !== at)) && !!summary[s];
              return (
                <li key={s} className={`rounded-input p-3 grid gap-0.5 ${done ? 'bg-surface-2' : 'bg-surface-2/50'}`}>
                  <span className="flex items-center gap-2 text-sm font-bold text-muted">
                    {done ? <span className="w-5 h-5 rounded-full grid place-items-center bg-kelly text-text border-thin border-border shrink-0"><Check weight="bold" size={12} aria-label={t('start.done')} /></span>
                      : <span className="w-5 h-5 rounded-full grid place-items-center border-std border-border-soft text-xs shrink-0">{i + 1}</span>}
                    {t(`activity.step.${s}` as StringKey)}
                    {done && <button type="button" onClick={() => goTo(i)} aria-label={t('activity.changeStep', { step: t(`activity.step.${s}` as StringKey) })} className="ml-auto min-h-8 px-2 -my-1 rounded-pill font-bold text-grape hover:bg-surface underline-offset-2 hover:underline">{t('activity.change')}</button>}
                  </span>
                  <b className={`leading-snug ${done ? '' : 'text-faint font-semibold'}`}>{done ? summary[s] : fixed && s === 'game' ? fixed.name : t('activity.notYet')}</b>
                </li>
              );
            })}
          </ol>
        </Panel>

        <div className="grid gap-3 min-w-0">
          <ol className="flex flex-wrap gap-2 list-none p-0 m-0" aria-label={t('activity.steps')}>
            {steps.map((s, i) => {
              const done = i < at || (given.has(s) && i !== at && !!summary[s]);
              const inner = <>{done ? <span className="w-6 h-6 rounded-full grid place-items-center bg-kelly text-text border-thin border-border shrink-0"><Check weight="bold" size={14} aria-label={t('start.done')} /></span>
                : <span className={`w-6 h-6 rounded-full grid place-items-center text-xs tabular-nums shrink-0 border-std ${i === at ? 'border-border bg-surface' : 'border-border-soft'}`}>{i + 1}</span>}
                <span className="min-w-0">{t(`activity.step.${s}` as StringKey)}</span></>;
              const look = `w-full min-h-11 px-2.5 rounded-pill font-bold text-sm flex items-center justify-center gap-1.5 whitespace-nowrap ${i === at ? 'bg-gold border-std border-border' : done ? 'bg-surface border-std border-transparent' : 'bg-surface/60 border-std border-transparent text-muted'}`;
              return <li key={s} aria-current={i === at ? 'step' : undefined} className="flex-1 min-w-fit">{done ? <button type="button" onClick={() => goTo(i)} className={`${look} hover-pop`}>{inner}</button> : <span className={look}>{inner}</span>}</li>;
            })}
          </ol>
          <Panel className="grid gap-4 min-w-0">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <span>{at > 0 && <Button onClick={() => goTo(at - 1)}><ArrowLeft weight="bold" size={18} />{t('activity.back')}</Button>}</span>
              <h2 className="title-bubble text-2xl sm:text-3xl text-center m-0"><Title text={t(`activity.q.${step}` as StringKey)} /></h2>
              <span className="justify-self-end">{at < steps.length - 1 && <Button variant="primary" disabled={!ready[step]} onClick={() => setAt(at + 1)}>{t('activity.next')}<ArrowRight weight="bold" size={18} /></Button>}</span>
            </div>

            {step === 'when' && (
              <div role="radiogroup" aria-label={t('activity.q.when')} className="grid sm:grid-cols-2 gap-3">
                {(['now', 'homework'] as const).filter((w) => w === 'now' || !fixed || ownDevice(fixed)).map((w) => {
                  const lock = w === 'homework' && !lim.homework;
                  const I = w === 'now' ? Play : CalendarCheck;
                  return (
                    <button key={w} type="button" role="radio" aria-checked={when === w} onClick={() => { setWhen(w); setHow(''); }}
                      className={`relative min-h-36 p-5 rounded-[1.1rem] border-bold text-left grid content-start gap-2 hover-pop ${when === w ? 'bg-butter border-border shadow-[0_4px_0_var(--ink)]' : 'bg-surface border-border-soft'}`}>
                      <span className="w-14 h-14 rounded-full border-std border-border grid place-items-center" style={{ background: w === 'now' ? MODE_BRIGHT.share : MODE_BRIGHT.solo }}><I weight="bold" size={28} aria-hidden="true" /></span>
                      <span className="font-display text-xl leading-tight">{t(`activity.when.${w}`)}</span>
                      <span className="text-sm font-semibold text-muted leading-snug">{t(`activity.when.${w}Hint`)}</span>
                      {lock && <span className="absolute top-3 right-3 rounded-pill bg-[#1d1a33] text-white px-2.5 min-h-7 inline-flex items-center gap-1 text-xs font-bold"><LockSimple weight="fill" size={12} aria-hidden="true" />Pro</span>}
                    </button>
                  );
                })}
                {when === 'homework' && !lim.homework && <div className="flex flex-wrap items-center gap-2 sm:col-span-2"><p className="font-bold">{t('activity.homeworkPro')}</p><UpgradeButton suggest="pro" className="min-h-10 px-3 text-sm" /></div>}
              </div>
            )}

            {step === 'game' && (
              <div className="grid gap-3">
                {boardAllowed && (
                  <div role="radiogroup" aria-label={t('activity.gameMode')} className="flex flex-wrap gap-2">
                    {([false, true] as const).map((b) => <button key={String(b)} type="button" role="radio" aria-checked={boardOn === b} onClick={() => { setBoardOn(b); setBoard(b && gameId ? [gameId] : []); }} className={`min-h-11 px-4 rounded-pill border-std font-bold inline-flex items-center gap-2 ${boardOn === b ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>{b ? <SquaresFour weight="bold" size={18} /> : <GameController weight="bold" size={18} />}{t(b ? 'activity.gameMode.board' : 'activity.gameMode.one')}</button>)}
                  </div>
                )}
                {isBoard && <p className="font-semibold m-0">{t('activity.boardPick')}</p>}
                <div role={isBoard ? 'group' : 'radiogroup'} aria-label={t('activity.q.game')} className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {GAMES.filter((g) => !isBoard || ownDevice(g)).filter((g) => !homework || ownDevice(g)).map((g) => {
                    const open = canPlayGame(tier, g.id);
                    const on = isBoard ? board.includes(g.id) : gameId === g.id;
                    return (
                      <button key={g.id} type="button" role={isBoard ? 'checkbox' : 'radio'} aria-checked={on} disabled={!open}
                        onClick={() => { if (isBoard) setBoard(on ? board.filter((x) => x !== g.id) : [...board, g.id]); else { setGameId(g.id); setHow(''); } }}
                        className={`${card(on)} overflow-hidden disabled:opacity-40`}>
                        <span className="relative block"><GameCover gameId={g.id} className="aspect-[16/10]" />{!open && <LockSimple weight="fill" size={28} className="absolute top-2 right-2" />}{on && isBoard && <Check weight="bold" size={22} className="absolute top-2 left-2 rounded-full bg-kelly border-std border-border p-0.5" />}</span>
                        <span className="p-2 grid gap-1"><span className="font-display text-lg">{g.name}</span><span className="flex gap-1.5">{shownModes(g.modes).map((m) => <ModeDot key={m} mode={m} small />)}</span></span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 'theme' && (
              <div className="grid gap-5">
                {gameIds.map((id) => (
                  <ThemePick key={id} heading={gameIds.length > 1 ? GAMES.find((g) => g.id === id)?.name : undefined}
                    themes={themesFor(id, made)} locked={(th) => th.source === 'library' && !lim.themesPlayable}
                    value={themeIdsFor(id)} onChange={(v) => setThemeFor({ ...themeFor, [id]: v })}
                    many={homework && !isBoard && lim.themeChoices && hasClasses} />
                ))}
              </div>
            )}

            {step === 'set' && <SetPicker sets={sets} value={setId} onChange={setSetId} />}

            {step === 'who' && (
              <div role="radiogroup" aria-label={t('activity.q.who')} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {!needsClassNow && (
                  <button type="button" role="radio" aria-checked={!here && classId === ''} onClick={() => { setHere(false); setClassId(''); }} className={`${card(!here && classId === '')} p-4 grid gap-1`}>
                    <span className="font-bold text-lg flex items-center gap-2"><QrCode weight="bold" size={20} />{t('activity.anyone')}</span><span className="text-sm font-semibold text-muted">{t('activity.anyoneHint')}</span>
                  </button>
                )}
                {!needsClassNow && !homework && (
                  <button type="button" role="radio" aria-checked={here} onClick={() => { setHere(true); setClassId(''); if (how && how !== 'screen' && how !== 'here') setHow(''); }} className={`${card(here)} p-4 grid gap-1`}>
                    <span className="font-bold text-lg flex items-center gap-2"><Desktop weight="bold" size={20} />{t('activity.here')}</span><span className="text-sm font-semibold text-muted">{t('activity.hereHint')}</span>
                  </button>
                )}
                {hasClasses && classes.map((c) => (
                  <button key={c.id} type="button" role="radio" aria-checked={classId === c.id} onClick={() => { setHere(false); setClassId(c.id); }} className={`${card(classId === c.id)} p-4 grid gap-1`}>
                    <span className="font-bold text-lg flex items-center gap-2"><UsersThree weight="bold" size={20} />{c.name}</span><span className="text-sm font-semibold text-muted">{t('activity.classHint')}</span>
                  </button>
                ))}
                {needsClassNow && <p className="text-sm font-bold m-0 sm:col-span-2 lg:col-span-3">{t('activity.needsClassNote')}</p>}
                {!lim.hasClasses && <div className="flex flex-wrap items-center gap-2 p-2"><p className="text-sm font-bold">{t('activity.classesPlus')}</p><UpgradeButton className="min-h-10 px-3 text-sm" /></div>}
              </div>
            )}

            {step === 'how' && (
              <div className="grid gap-4">
                {!homework && !isBoard && (
                  <div role="radiogroup" aria-label={t('activity.q.how')} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {hows.map(({ id, icon: Icon, mode }) => {
                      const p = planFor(id);
                      return (
                        <button key={id} type="button" role="radio" aria-checked={how === id} onClick={() => setHow(id)}
                          className={`relative min-h-36 p-4 rounded-[1.1rem] border-bold text-left grid content-start gap-2 hover-pop ${how === id ? 'bg-butter border-border shadow-[0_4px_0_var(--ink)]' : 'bg-surface border-border-soft'}`}>
                          <span className="w-12 h-12 rounded-full border-std border-border grid place-items-center" style={{ background: MODE_BRIGHT[mode] }}><Icon weight="bold" size={26} aria-hidden="true" /></span>
                          <span className="font-display text-lg leading-tight">{t(`activity.how.${id}`)}</span>
                          <span className="text-sm font-semibold text-muted leading-snug">{t(`activity.how.${id}Hint`)}</span>
                          {p && <span className="absolute top-3 right-3 rounded-pill bg-[#1d1a33] text-white px-2.5 min-h-7 inline-flex items-center gap-1 text-xs font-bold"><LockSimple weight="fill" size={12} aria-hidden="true" />{p}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
                {(homework || isBoard) && <p className="font-semibold m-0">{t(homework ? 'activity.howHomework' : 'activity.howBoard')}</p>}
                {how === 'lobby' && !lim.liveMode && <div className="flex flex-wrap items-center gap-2"><p className="font-bold">{t('activity.liveOnly')}</p><UpgradeButton suggest="plus" className="min-h-10 px-3 text-sm" /></div>}
                {!homework && how === 'screen' && <Choices label={t('host.teams')} value={teams} onChange={setTeams} options={(['teacher', 'random', 'class'] as const).filter((k) => k !== 'class' || !!classId).map((k) => ({ id: k, title: t(`host.teams.${k}`), hint: t(`host.teams.${k}Hint`) }))} />}
                {!homework && how === 'lobby' && <Choices label={t('live.howPlay')} value={together} onChange={setTogether} options={(['together', 'compete'] as const).map((k) => ({ id: k, title: t(`live.mode.${k}`), hint: t(`live.mode.${k}Hint`), art: <ClassModeIcon mode={k} /> }))} />}
                {homework && (
                  <div className="grid sm:grid-cols-2 gap-x-4 gap-y-4 items-start max-w-3xl">
                    <label className="grid gap-1 font-bold">{t('hw.starts')}
                      <input type="date" value={starts} min={today} max={due} onChange={(e) => setStarts(e.target.value || today)} className="min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface" />
                    </label>
                    <label className="grid gap-1 font-bold">{t('hw.ends')}
                      <input type="date" value={due} min={starts} max={lastDue} onChange={(e) => setDue(e.target.value || due)} className="min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface" />
                      {lastDue && <span className="text-sm font-semibold text-muted">{t('hw.endLimit', { days })}</span>}
                    </label>
                    <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1 sm:col-span-2 items-start">
                      <label className="grid gap-1 font-bold">{t('hw.endBy')}
                        <select value={endBy} onChange={(e) => setEndBy(e.target.value as HomeworkEnd)} className="min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface">
                          {endChoices.map((k) => <option key={k} value={k}>{t(`hw.end.${k}`)}</option>)}
                        </select>
                      </label>
                      <label className="grid gap-1 font-bold">
                        <span>{t(`hw.end.${endBy}Field`)}</span>
                        <span className="flex items-center gap-2 whitespace-nowrap">
                          <input type="number" min={1} max={endBy === 'accuracy' ? 100 : endBy === 'xp' ? 10000 : endBy === 'time' ? 120 : 200} step={endBy === 'xp' ? 50 : endBy === 'accuracy' ? 5 : 1} value={endValue}
                            onChange={(e) => setEndN({ ...endN, [endBy]: Math.max(1, Math.min(endBy === 'accuracy' ? 100 : 10000, Number(e.target.value) || 1)) })}
                            className="w-28 min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface" />
                          <span className="font-bold">{t(`hw.end.${endBy}Unit`)}</span>
                        </span>
                        <span className="text-sm font-semibold text-muted">{endBy === 'questions' ? t('hw.end.questionsHint', { count: set?.questions.length ?? 0 }) : endBy === 'accuracy' ? t('hw.end.accuracyHint', { n: ACCURACY_MIN }) : t(`hw.end.${endBy}Hint`)}</span>
                      </label>
                    </div>
                  </div>
                )}
                {/* Defaults first; everything else behind one button (owner, 2026-12-05). */}
                {gameIds.length > 0 && (canSet || showTimer) && (
                  <div className="grid gap-3">
                    <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="justify-self-start min-h-11 px-4 rounded-pill border-std border-border bg-surface font-bold inline-flex items-center gap-2 hover-pop">
                      <GearSix weight="bold" size={18} aria-hidden="true" />{t('activity.more')}<CaretDown weight="bold" size={14} className={`motion-safe:transition-transform ${more ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                    {more && (
                      <div className="grid gap-4 rounded-input bg-surface-2 p-4">
                        {hasCpu && homework && (
                          <label className="grid gap-1 font-bold max-w-xs">{t('teams.level')}
                            <select value={cpuLevel} onChange={(e) => setCpuLevel(e.target.value as typeof cpuLevel)} className="min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface">
                              {(['easy', 'medium', 'hard'] as const).map((lv) => <option key={lv} value={lv}>{t(`opt.${lv}`)}</option>)}
                            </select>
                            <span className="text-sm font-semibold text-muted">{t('activity.levelHint')}</span>
                          </label>
                        )}
                        {canSet && gameIds.map((id) => {
                          const list = ACTIVITY_SETTINGS[id] ?? [];
                          const items = itemsOf(id);
                          const cur = settingsFor(id);
                          const setOne = (key: string, v: unknown) => setGameSettings({ ...gameSettings, [id]: { ...gameSettings[id], [key]: v } });
                          if (!list.length && !items.length) return null;
                          return (
                            <section key={id} className="grid gap-3" aria-label={GAMES.find((g) => g.id === id)?.name}>
                              {gameIds.length > 1 && <h3 className="m-0 font-heading font-bold text-lg">{GAMES.find((g) => g.id === id)?.name}</h3>}
                              <div className="grid sm:grid-cols-2 gap-3">
                                {list.map((st) => st.kind === 'toggle'
                                  ? <Toggle key={st.key} label={t(st.label)} value={!!cur[st.key]} onChange={(v) => setOne(st.key, v)} />
                                  : st.kind === 'number'
                                    ? <label key={st.key} className="grid gap-1 font-bold">{t(st.label)}<input type="number" min={st.min} max={st.max} value={Number(cur[st.key])} onChange={(e) => setOne(st.key, Math.max(st.min, Math.min(st.max, Number(e.target.value) || st.min)))} className="w-28 min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface" /></label>
                                    : <label key={st.key} className="grid gap-1 font-bold">{t(st.label)}<select value={String(cur[st.key])} onChange={(e) => setOne(st.key, st.number ? Number(e.target.value) : e.target.value)} className="min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface">{st.options.map((o) => <option key={o.value} value={o.value}>{o.label === st.label ? o.value : t(o.label)}</option>)}</select></label>)}
                              </div>
                              {items.length > 0 && (
                                <fieldset className="grid gap-2 m-0 p-0 border-0">
                                  <legend className="font-bold mb-2">{t('activity.powerUps')}</legend>
                                  <div className="flex flex-wrap gap-2">
                                    {items.map((it) => {
                                      const on = !(powerOff[id] ?? []).includes(it.id);
                                      return <button key={it.id} type="button" role="checkbox" aria-checked={on} onClick={() => setPowerOff({ ...powerOff, [id]: on ? [...(powerOff[id] ?? []), it.id] : (powerOff[id] ?? []).filter((x) => x !== it.id) })}
                                        className={`min-h-10 px-3 rounded-pill border-std font-bold inline-flex items-center gap-1.5 ${on ? 'bg-mint border-border' : 'bg-surface border-border-soft text-muted'}`}>{on && <Check weight="bold" size={14} aria-hidden="true" />}{it.name}</button>;
                                    })}
                                  </div>
                                </fieldset>
                              )}
                            </section>
                          );
                        })}
                        {showTimer && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="grid gap-1 font-bold">{t(isBoard ? 'activity.endsIn' : 'activity.playFor')}
                      <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface">
                        {[0, 5, 10, 15, 20, 25, 30, 45, 60].map((m) => <option key={m} value={m}>{m ? t('activity.minutes', { count: m }) : t('activity.noLimit')}</option>)}
                      </select>
                      <span className="text-sm font-semibold text-muted">{t('activity.clockHint')}</span>
                    </label>
                    <label className="grid gap-1 font-bold">{t('activity.goal')}
                      <input type="number" min={0} step={10} value={goal || ''} placeholder={t('activity.goalNone')} onChange={(e) => setGoal(Math.max(0, Number(e.target.value) || 0))} className="min-h-11 px-3 rounded-input border-std border-border font-bold bg-surface" />
                      <span className="text-sm font-semibold text-muted">{t('activity.goalHint')}</span>
                    </label>
                  </div>
                )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {step === 'go' && set && gameIds.length > 0 && (
              <div className="grid gap-4">
                {/* Everything picked, in one left-aligned list (owner, 2026-11-30). */}
                <ul className="list-none m-0 p-0 grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
                  {preview.map(({ icon: I, label, value }) => (
                    <li key={label} className="flex items-start gap-3">
                      <span className="w-10 h-10 rounded-full border-std border-border bg-gamify grid place-items-center shrink-0"><I weight="bold" size={20} aria-hidden="true" /></span>
                      <span className="grid min-w-0"><span className="text-sm font-bold text-muted">{label}</span><b className="leading-snug">{value}</b></span>
                    </li>
                  ))}
                </ul>
                <div className="rounded-panel p-5 grid justify-items-start gap-3 bg-gamify border-std border-border">
                  {code ? <CodeBox big code={code} setName={set.name} onCopied={() => setStatus(t('host.copied'))} />
                    : <Button variant={!homework && (how === 'screen' || how === 'here' || how === 'lobby') ? 'go' : 'main'} size="lg" disabled={making} aria-busy={making} onClick={() => void finish()}>{making ? <CircleNotch weight="bold" size={20} className="motion-safe:animate-spin" aria-hidden="true" /> : <GoIcon weight={how === 'screen' || how === 'here' ? 'fill' : 'bold'} size={20} />}{making ? t('activity.making') : t(`activity.go.${goKey}` as StringKey)}</Button>}
                </div>
                <Tips items={tips} />
                <p role="status" aria-live="polite" className="font-bold min-h-6 m-0">{status}</p>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </main>
  );
}

// Helpful tips under a caret, closed until opened (owner, 2026-11-30).
function Tips({ items }: { items: string[] }) {
  return (
    <details className="group rounded-input bg-surface-2 px-4 py-3">
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden inline-flex items-center gap-2 font-bold min-h-8"><Lightbulb weight="bold" size={18} aria-hidden="true" />{t('activity.tips')}<CaretDown weight="bold" size={14} className="motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
      <ul className="list-disc pl-6 mt-2 mb-0 grid gap-1 text-sm font-semibold">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </details>
  );
}

// The look for one game: theme cards drawn in the one cover format. `many`:
// homework can offer students several themes to pick from (Pro).
function ThemePick({ heading, themes, value, onChange, many, locked }: { heading?: string; themes: GameTheme[]; value: string[]; onChange: (v: string[]) => void; many: boolean; locked: (th: GameTheme) => boolean }) {
  const chosen = value.length ? value : [themes[0]?.id];
  const tap = (id: string) => {
    if (!many) { onChange([id]); return; }
    const on = chosen.includes(id);
    const next = on ? chosen.filter((x) => x !== id) : [...chosen, id].slice(0, MAX_THEMES);
    onChange(next.length ? next : [themes[0].id]);
  };
  const wrap = (children: ReactNode) => heading ? <section className="grid gap-2" aria-label={heading}><h3 className="m-0 font-heading font-bold text-lg">{heading}</h3>{children}</section> : <>{children}</>;
  return wrap(
    <div className="grid gap-2">
      {many && <p className="m-0 text-sm font-semibold text-muted">{t('activity.theme.manyHint', { max: MAX_THEMES })}</p>}
      <div role={many ? 'group' : 'radiogroup'} aria-label={heading ?? t('activity.q.theme')} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {themes.map((th) => {
          const on = chosen.includes(th.id);
          return (
            <button key={th.id} type="button" role={many ? 'checkbox' : 'radio'} aria-checked={on} disabled={locked(th)} onClick={() => tap(th.id)}
              className={`rounded-input border-bold text-left bg-surface overflow-hidden disabled:opacity-60 ${on ? 'border-border ring-4 ring-border ring-offset-4 ring-offset-paper' : 'border-border-soft'}`}>
              <span className="relative block"><GameScene theme={th} className="w-full" />{on && <Check weight="bold" size={22} className="absolute top-2 left-2 rounded-full bg-kelly border-std border-border p-0.5" />}{locked(th) && <span className="absolute top-2 right-2 rounded-pill bg-[#1d1a33] text-white px-2 min-h-7 inline-flex items-center gap-1 text-xs font-bold"><LockSimple weight="fill" size={12} aria-hidden="true" />Plus</span>}</span>
              <span className="p-2 block font-bold">{th.name}</span>
            </button>
          );
        })}
      </div>
    </div>,
  );
}
