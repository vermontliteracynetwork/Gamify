import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GAMES } from '../games/registry';
import { useTeacher } from '../auth/session';
import { greeting, leaveHome, nextVisit } from './greeting';
import { GameCover } from '../games/covers';
import { ArrowRight, CalendarCheck, ChartBar, Check, GameController, PaintBrush, Play, Plus, Sticker, Stack, Target, UserCircle, UsersThree, Warning } from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import { data } from '../data';
import { useAsync, useMySets } from '../data/hooks';
import { t } from '../i18n';
import type { StringKey } from '../i18n/en';
import { buttonClasses, PageHeader } from '../ui/kit';
import Meter from '../ui/Meter';
import TeacherNav from '../ui/TeacherNav';
import { AXIS, BAR, ChartContainer, ChartTooltip, ChartTooltipContent, useChartAnimate } from '../ui/chart';
import { useStartSteps } from './GetStarted';
import { firstTryPct, questionStats } from './reports';
import { bandColor } from './portalParts';
import { TIERS } from '../config';
import { useTier } from '../data/hooks';
import { UpgradeButton } from '../billing/Upgrade';
import { BlogCycler, ProPeek, ThemeRow } from './HomeExtras';

// The teacher's home: the command space for the whole portal (owner,
// 2026-11-30: "a dashboard of cards with simple spacing and layout, icons and
// visual charts ... not overwhelming"). Four rows, read top to bottom:
//   1 Four shortcut cards, and the get-started steps until done
//   2 Four numbers: classes, students, question sets, right on first try
//   3 This week's answers as a bar chart, and the question to reteach
//   4 Every place in the portal as an icon tile
// Only real data; an empty card says what will fill it and its one next step.
const card = 'bg-surface border-std border-border rounded-[1.125rem] p-5 shadow-[0_3px_0_var(--color-border)] min-w-0';

export default function TeacherHome() {
  const start = useStartSteps();
  const tierNow = useTier();
  const insights = TIERS[tierNow].questionReports;
  const pro = tierNow === 'pro';
  const animate = useChartAnimate();
  const teacher = useTeacher();
  const [visit] = useState(nextVisit);
  useEffect(() => () => leaveHome(), []);
  const { value: mineSets = [] } = useMySets();
  const { value: facts } = useAsync(async () => {
    const [classes, log] = await Promise.all([data.listClassrooms(), data.listQuestionLog()]);
    const students = (await Promise.all(classes.map((c) => data.listStudents(c.id)))).reduce((n, l) => n + l.length, 0);
    return { classes: classes.length, students, log };
  });
  const unfinished = !!start && start.count < start.steps.length;
  const nextIdx = start ? start.steps.findIndex((s) => !s.done) : -1;
  const log = facts?.log ?? [];
  const week = log.filter((e) => Date.now() - new Date(e.at).getTime() < 7 * 86400000);
  const first = week.length ? firstTryPct(week) : null;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    const key = d.toLocaleDateString('en-CA');
    return { day: d.toLocaleDateString(undefined, { weekday: 'short' }), answered: week.filter((e) => new Date(e.at).toLocaleDateString('en-CA') === key).length };
  });
  const reteach = questionStats(week).filter((q) => q.answered >= 3).sort((a, b) => a.first - b.first)[0];

  const stats: { icon: Icon; label: StringKey; value: string; to: string; bg: string }[] = [
    { icon: UsersThree, label: 'teacherHome.stat.classes', value: `${facts?.classes ?? 0}`, to: '/teacher/classes', bg: 'var(--blue-crystal)' },
    { icon: UserCircle, label: 'teacherHome.stat.students', value: `${facts?.students ?? 0}`, to: '/teacher/classes', bg: 'var(--mint)' },
    { icon: Stack, label: 'teacherHome.stat.sets', value: `${mineSets.length}`, to: '/teacher/sets', bg: 'var(--butter)' },
    { icon: Target, label: 'teacherHome.stat.first', value: first === null ? '–' : `${first}%`, to: '/teacher/reports', bg: 'var(--blush)' },
  ];
  const places: { icon: Icon; label: StringKey; to: string; bg: string }[] = [
    { icon: UsersThree, label: 'teacherNav.classes', to: '/teacher/classes', bg: 'var(--blue-crystal)' },
    { icon: GameController, label: 'teacherNav.games', to: '/teacher/games', bg: 'var(--lavender)' },
    { icon: Stack, label: 'teacherNav.sets', to: '/teacher/sets', bg: 'var(--butter)' },
    { icon: ChartBar, label: 'teacherNav.reports', to: '/teacher/reports', bg: 'var(--blush)' },
    { icon: PaintBrush, label: 'teacherNav.themes', to: '/teacher/themes', bg: 'var(--mint)' },
    { icon: Sticker, label: 'teacherNav.achievements', to: '/teacher/achievements', bg: 'var(--peach)' },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24">
      <TeacherNav startOpen={false} />
      {/* The very first visit says Welcome to Gamify; after that the greeting cycles (owner, 2026-12-06). */}
      <PageHeader title={visit === 0 && unfinished ? t('teacherHome.title') : greeting(teacher?.name, tierNow !== 'free', visit)} />
      <div className="grid gap-5">
        {/* Row 1: start something. */}
        <div className={`grid gap-5 items-start ${unfinished ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : ''}`}>
          {/* Four shortcut cards, each its own brand color (owner, 2026-11-30:
              "remove start something ... card shortcut buttons with icons ...
              stop relying so heavily on the dark purple"). */}
          <nav aria-label={t('teacherHome.shortcuts')} className={`grid gap-4 content-start ${unfinished ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
            {([
              ['/teacher/activity', Plus, t('teacherNav.create'), 'var(--lemon)'],
              ['/teacher/games', Play, t('teacherHome.playNow'), 'var(--mint)'],
              ['/teacher/sets', Stack, t('teacherHome.q.sets'), 'var(--blue-crystal)'],
              ['/teacher/reports', CalendarCheck, t('teacherHome.q.reports'), 'var(--blush)'],
            ] as [string, Icon, string, string][]).map(([to, I, label, bg]) => (
              <Link key={to} to={to} className="hover-pop min-h-[7.5rem] p-4 rounded-panel border-bold border-border no-underline text-text grid content-between gap-3" style={{ background: bg, boxShadow: 'var(--shadow-sticker)' }}>
                <span className="w-12 h-12 rounded-full bg-white border-std border-border grid place-items-center" aria-hidden="true"><I weight={I === Play ? 'fill' : 'bold'} size={24} /></span>
                <b className="font-heading text-lg leading-tight">{label}</b>
              </Link>
            ))}
          </nav>
          {start && unfinished && (
            <section aria-labelledby="th-steps" className={`${card} grid gap-3 content-start`}>
              <h2 id="th-steps" className="font-heading font-bold text-lg m-0">{t('teacherHome.progress', { done: start.count, total: start.steps.length })}</h2>
              <Meter part={start.count / start.steps.length} width="100%" height={14} label={t('teacherHome.progress', { done: start.count, total: start.steps.length })} />
              <ol className="list-none m-0 p-0 grid gap-2">
                {start.steps.map((s, i) => {
                  const next = i === nextIdx;
                  return (
                    <li key={s.key} className={`rounded-input px-3 py-2 flex items-center gap-3 ${s.done ? 'bg-mint-soft' : next ? 'bg-butter' : 'bg-surface-2'}`}>
                      <span className={`w-8 h-8 rounded-full grid place-items-center font-bold shrink-0 border-std border-border ${s.done ? 'bg-kelly' : 'bg-surface'}`}>{s.done ? <Check weight="bold" size={16} aria-label={t('start.done')} /> : i + 1}</span>
                      <b className={`flex-1 text-sm ${s.done ? 'line-through text-muted' : ''}`}>{t(`start.step.${s.key}` as StringKey)}</b>
                      {next && <Link to={s.to} className={buttonClasses('primary', '', 'sm')}>{t('teacherHome.go')}<ArrowRight weight="bold" size={14} /></Link>}
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
        </div>

        {/* Row 2: four numbers, each a door to its page. */}
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
          {stats.map(({ icon: I, label, value, to, bg }) => (
            <li key={label}>
              <Link to={to} className={`${card} hover-pop flex items-center gap-3 no-underline text-text`}>
                <span className="w-12 h-12 rounded-full grid place-items-center border-std border-border shrink-0" style={{ background: bg }}><I weight="bold" size={22} aria-hidden="true" /></span>
                <span className="grid min-w-0"><span className="font-score text-3xl leading-none tabular-nums">{value}</span><span className="text-sm font-bold text-muted">{t(label)}</span></span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Row 3: this week, at a glance. */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <section aria-labelledby="th-week" className={`${card} grid gap-3`}>
            <div className="flex items-baseline justify-between gap-2"><h2 id="th-week" className="font-heading font-bold text-lg m-0">{t('teacherHome.week')}</h2><span className="font-bold text-sm text-muted tabular-nums">{t('teacherHome.weekCount', { n: week.length })}</span></div>
            {week.length ? (
              <ChartContainer label={t('teacherHome.weekLabel', { n: week.length })} height={170} config={{ answered: { label: t('teacherHome.answered'), color: 'var(--grape)' } }}>
                <BarChart data={days} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                  <XAxis dataKey="day" {...AXIS} /><YAxis {...AXIS} allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} cursor={{ fill: 'rgba(29,26,51,0.05)' }} />
                  <Bar dataKey="answered" fill="var(--color-answered)" {...BAR} isAnimationActive={animate} />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="rounded-input border-[2.5px] border-dashed border-muted p-5 grid justify-items-center text-center gap-2">
                <ChartBar weight="bold" size={28} aria-hidden="true" />
                <p className="m-0 font-bold text-muted">{t('teacherHome.empty.reportsWhy')}</p>
                <Link to="/teacher/activity" className={buttonClasses('secondary', '', 'sm')}>{t('teacherNav.create')}<ArrowRight weight="bold" size={14} /></Link>
              </div>
            )}
          </section>
          <section aria-labelledby="th-reteach" className={`${card} grid gap-3 content-start`}>
            <h2 id="th-reteach" className="font-heading font-bold text-lg m-0 flex items-center gap-2"><Warning weight="bold" size={20} aria-hidden="true" />{t('teacherHome.reteach')}</h2>
            {/* Insights are Plus and Pro (owner, 2026-11-30); Free sees the Example class's, grayed. */}
            {!insights ? (
              <div className="grid gap-2">
                <div ref={(el) => el?.setAttribute('inert', '')} aria-hidden="true" className="opacity-55 grid gap-1 pointer-events-none select-none">
                  <p className="m-0 font-bold text-lg leading-snug">7 + 8 =</p>
                  <span className="inline-flex items-center gap-2 font-bold text-sm"><span className="w-3 h-3 rounded-full" style={{ background: bandColor(41) }} />{t('teacherHome.reteachPct', { pct: 41 })}</span>
                </div>
                <p className="m-0 text-sm font-bold">{t('teacherHome.insightsPlus')}</p>
                <UpgradeButton suggest="plus" className="min-h-10 px-3 text-sm justify-self-start" />
              </div>
            ) : reteach ? (
              <>
                <p className="m-0 font-bold text-lg leading-snug">{reteach.prompt}</p>
                <span className="inline-flex items-center gap-2 font-bold text-sm"><span className="w-3 h-3 rounded-full" style={{ background: bandColor(reteach.first) }} />{t('teacherHome.reteachPct', { pct: reteach.first })}</span>
                <Link to="/teacher/reports" className={buttonClasses('secondary', 'justify-self-start', 'sm')}>{t('teacherHome.reports')}<ArrowRight weight="bold" size={14} /></Link>
              </>
            ) : <p className="m-0 font-semibold text-muted">{t('teacherHome.empty.attentionWhy')}</p>}
          </section>
        </div>

        {/* Row 4: themes to try, one row that always fits (owner, 2026-11-30). */}
        <ThemeRow log={log} />

        {/* Row 5: an idea from the blog beside every place in the portal. */}
        {/* Both cards the same height now the blog cover is 4:3 (Quality Reviewer, 2026-12-06). */}
        <div className="grid gap-5 items-stretch lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <BlogCycler />
        {/* Shorter (owner, 2026-12-06: "make the everything in your portal section shorter and add under it a section that suggests they make a new theme"). */}
        <div className="grid gap-5 content-stretch grid-rows-[auto_1fr] min-w-0">
        <section aria-labelledby="th-places" className={`${card} grid gap-2 !py-4`}>
          <h2 id="th-places" className="font-heading font-bold text-lg m-0">{t('teacherHome.places')}</h2>
          <ul className="grid grid-cols-3 sm:grid-cols-6 gap-1 list-none p-0 m-0">
            {places.map(({ icon: I, label, to, bg }) => (
              <li key={label}>
                <Link to={to} className="hover-pop grid justify-items-center gap-1.5 rounded-input p-2 no-underline text-text hover:bg-surface-2 text-center">
                  <span className="w-10 h-10 rounded-[0.8rem] grid place-items-center border-std border-border" style={{ background: bg }}><I weight="bold" size={20} aria-hidden="true" /></span>
                  <span className="text-xs font-bold leading-tight">{t(label)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        {/* Fills its height with three games to start from (Quality Reviewer, 2026-12-06: the card was mostly empty). */}
        <section aria-labelledby="th-newtheme" className={`${card} grid content-between gap-3`} style={{ background: 'var(--mint)' }}>
          <div className="flex items-center gap-4">
            <span className="w-14 h-14 shrink-0 rounded-[1rem] grid place-items-center border-std border-border bg-surface rotate-[-4deg]"><PaintBrush weight="bold" size={30} aria-hidden="true" /></span>
            <div className="grid gap-1 min-w-0">
              <h2 id="th-newtheme" className="font-heading font-bold text-lg m-0">{t('teacherHome.newTheme')}</h2>
              <p className="m-0 font-semibold">{t('teacherHome.newThemeWhy')}</p>
            </div>
          </div>
          <ul className="grid grid-cols-3 gap-3 list-none p-0 m-0">
            {(['game-show', 'castle-quest', 'match-three'] as const).map((id) => (
              <li key={id} className="min-w-0">
                <Link to={`/teacher/themes/${id}`} aria-label={t('teacherHome.newThemeFor', { game: GAMES.find((g) => g.id === id)?.name ?? id })} className="hover-pop block rounded-[0.8rem] border-std border-border overflow-hidden bg-surface" style={{ boxShadow: '0 3px 0 var(--color-border)' }}>
                  <GameCover gameId={id} className="w-full" />
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/teacher/themes" className={buttonClasses('primary', 'justify-self-start', 'sm')}>{t('teacherHome.newThemeGo')}<ArrowRight weight="bold" size={14} /></Link>
        </section>
        </div>
        </div>

        {/* Free and Plus: what Pro adds, locked but visible, one tap to upgrade. */}
        {!pro && <ProPeek />}
      </div>
    </main>
  );
}
