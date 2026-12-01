import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowCounterClockwise, ArrowLeft, ArrowRight, CheckCircle, Info, LinkSimple, Lightbulb, Printer, TrendDown, TrendUp, Warning } from '@phosphor-icons/react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts';
import type { QuestionLogEntry, QuestionSet, Student } from '../data/types';
import { useStandardText } from '../data/standardText';
import { t } from '../i18n';
import type { StringKey } from '../i18n/en';
import { AXIS, ChartContainer, ChartTooltip, ChartTooltipContent, useChartAnimate } from '../ui/chart';
import { buttonClasses, fieldClasses } from '../ui/kit';
import {
  accuracyOverTime, activityRuns, answeredOf, bySkill, dayOf, firstTryPct, isFirstTry, playWeek, questionStats, retention, rightPct, studentStats,
  percent, type ActivityRun,
} from './reports';
import type { ReportNames } from './reportDoc';

// The report views from the approved /brand Teacher portal (7a Class
// overview, 7b One Activity, 7d Small group and 1:1; teacher 2026-11-25:
// "apply the new mockups that are in the brand page to the main site"). Each
// card answers one question and ends with a plain takeaway and one next step
// (formative assessment: the evidence becomes the next teaching move, Black
// and Wiliam). Color always comes with a second cue: the number, an icon or
// a dashed 80% line (WCAG 1.4.1). Only real answers from the question log;
// a card with nothing to show says so plainly.

export interface ViewInput {
  log: QuestionLogEntry[];
  students: Student[];
  names: ReportNames;
  sets: QuestionSet[];
  classId: string;
  example: boolean;
}

export const BAND = { high: '#22b04a', mid: '#fabe37', low: '#f055a5' } as const;
export const bandColor = (p: number) => (p >= 80 ? BAND.high : p >= 50 ? BAND.mid : BAND.low);
const GRAPE = '#6a45f0', SKY = '#4ba3e8', TEAL = '#1fb5a8', INK = '#1d1a33';

export const fmtShort = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const fmtWeekday = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
const fmtLong = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const cut = (s: string, n = 26) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const listNames = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const activityLink = (classId: string, setId?: string) => `/teacher/activity?${new URLSearchParams(Object.entries({ class: classId, set: setId ?? '' }).filter(([, v]) => v)).toString()}`;

// ---------- shared parts ----------
type Action = { label: string; icon?: ReactNode; to?: string; onClick?: () => void };
function ActionButton({ a, main = true }: { a: Action; main?: boolean }) {
  const inner = <>{a.icon ?? <ArrowRight weight="bold" size={16} />}{a.label}</>;
  const cls = buttonClasses(main ? 'main' : 'secondary', 'shrink-0', 'sm');
  return a.to ? <Link to={a.to} className={cls}>{inner}</Link> : <button type="button" onClick={a.onClick} className={cls}>{inner}</button>;
}

/** The plain-language takeaway plus one next step, under every chart. */
export function Takeaway({ text, action }: { text: string; action?: Action }) {
  return (
    <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 rounded-input bg-butter px-3 py-2">
      <Lightbulb weight="bold" size={18} className="shrink-0" aria-hidden="true" />
      <p className="m-0 flex-1 min-w-[12rem] text-sm font-bold leading-snug">{text}</p>
      {action && <ActionButton a={action} />}
    </div>
  );
}

function Tip({ text }: { text: string }) {
  return <span title={text} aria-label={text} role="img" className="inline-grid place-items-center text-muted"><Info weight="bold" size={15} /></span>;
}

export function ReportCard({ title, tip, right, children, className = '' }: { title: string; tip?: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`bg-surface border-bold border-border rounded-panel p-4 flex flex-col gap-3 min-w-0 ${className}`} style={{ boxShadow: 'var(--shadow-sticker)' }}>
      <header className="flex flex-wrap items-center gap-2">
        <h2 className="font-heading font-bold text-base m-0">{title}</h2>{tip && <Tip text={tip} />}<span className="flex-1" />{right}
      </header>
      {children}
    </section>
  );
}

/** A chart or list with nothing to show yet: what will fill it, in plain words. */
function Empty({ text, action }: { text: string; action?: Action }) {
  return (
    <div className="flex-1 rounded-input border-[2.5px] border-dashed border-muted bg-surface/60 p-4 grid justify-items-center content-center text-center gap-2 min-h-[8rem]">
      <p className="m-0 text-sm font-bold text-muted max-w-[28rem]">{text}</p>
      {action && <ActionButton a={action} main={false} />}
    </div>
  );
}

function BandIcon({ pct }: { pct: number }) {
  return pct >= 80 ? <CheckCircle weight="fill" size={16} className="text-success-ink shrink-0" aria-hidden="true" /> : pct < 50 ? <Warning weight="fill" size={16} className="text-error shrink-0" aria-hidden="true" /> : <span className="w-4 shrink-0" aria-hidden="true" />;
}

/** A bar on a 0 to 100 scale, its band color, the number and an icon for high or low, and a tick at 80%. */
export function PctBar({ pct, w = '5rem' }: { pct: number; w?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-bold tabular-nums whitespace-nowrap">
      <span className="relative h-3 rounded-pill border border-border bg-surface-2 overflow-hidden shrink-0" style={{ width: w }} aria-hidden="true">
        <span className="block h-full" style={{ width: `${pct}%`, background: bandColor(pct) }} />
        <span className="absolute top-0 bottom-0 border-l-[1.5px] border-dashed border-border" style={{ left: '80%' }} />
      </span>
      <BandIcon pct={pct} />{pct}%
    </span>
  );
}


function Stat({ label, value, delta, tip }: { label: string; value: string; delta?: number; tip?: string }) {
  return (
    <div className="bg-surface border-std border-border rounded-input px-4 py-3 grid gap-0.5 content-start">
      <span className="text-sm font-bold text-muted flex items-center gap-1">{label}{tip && <Tip text={tip} />}</span>
      <span className="flex flex-wrap items-baseline gap-x-2">
        <b className="font-heading text-[1.75rem] leading-tight tabular-nums">{value}</b>
        {delta !== undefined && delta !== 0 && (
          <span className={`text-sm font-bold inline-flex items-center gap-0.5 ${delta > 0 ? 'text-success-ink' : 'text-error'}`}>
            {delta > 0 ? <TrendUp weight="bold" size={14} aria-hidden="true" /> : <TrendDown weight="bold" size={14} aria-hidden="true" />}
            {delta > 0 ? '+' : ''}{delta}<span className="sr-only"> {t('rx.points')}</span>
          </span>
        )}
      </span>
    </div>
  );
}

/** A line key: solid or dashed, so the two lines differ by more than color. */
function LineKey({ items }: { items: { label: string; color: string; dash?: boolean; dots?: boolean }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] font-bold" aria-hidden="true">
      {items.map((k) => <span key={k.label} className="inline-flex items-center gap-1.5"><span className={`w-6 ${k.dots ? 'border-t-[3px] border-dotted' : k.dash ? 'border-t-[3px] border-dashed' : 'border-t-[3px]'}`} style={{ borderColor: k.color }} />{k.label}</span>)}
    </div>
  );
}

const standardsFor = (sets: QuestionSet[]) => { const m = new Map(sets.map((s) => [s.id, s.standards])); return (id?: string) => (id ? m.get(id) : undefined); };

// ---------- 7a. Class overview ----------
export function ClassOverview({ log, students, names, sets, classId, example, onSeeQuestion }: ViewInput & { onSeeQuestion: (prompt: string) => void }) {
  const animate = useChartAnimate();
  const stdText = useStandardText();
  const time = useMemo(() => accuracyOverTime(log), [log]);
  const skills = useMemo(() => bySkill(log, standardsFor(sets)), [log, sets]);
  const missed = useMemo(() => questionStats(log), [log]);
  const lastDay = useMemo(() => log.reduce((d, e) => (dayOf(e) > d ? dayOf(e) : d), ''), [log]);
  const week = useMemo(() => (lastDay ? playWeek(log, lastDay) : undefined), [log, lastDay]);
  const kept = useMemo(() => retention(log), [log]);
  const allDays = useMemo(() => { const m = new Map<string, Set<string>>(); for (const e of log) if (e.studentId) m.set(e.studentId, new Set([...(m.get(e.studentId) ?? []), dayOf(e)])); return m; }, [log]);
  const answered = log.filter((e) => e.outcome !== 'left').length;
  const roster = students.length ? students : [...allDays.keys()].map((id) => ({ id, name: names.student(id) }));
  const threePlus = roster.filter((s) => (allDays.get(s.id)?.size ?? 0) >= 3).length;
  const pts = time.points;
  const first = pts[0], last = pts[pts.length - 1];
  const delta = (k: 'right' | 'first') => (pts.length >= 2 ? last[k] - first[k] : undefined);
  const when = (key: string) => (time.by === 'week' ? t('rx.weekOf', { day: fmtShort(key) }) : fmtShort(key));
  const setWith = (code: string) => {
    const counts = new Map<string, number>();
    for (const e of log) if (e.setId && sets.find((s) => s.id === e.setId)?.standards?.includes(code)) counts.set(e.setId, (counts.get(e.setId) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
  };
  const realClass = example ? '' : classId;

  if (!log.length) return <ReportCard title={t('rx.overview')}><p className="font-bold m-0">{t('reports.empty')}</p></ReportCard>;

  // Takeaways, each from the numbers on its own card.
  const accText = pts.length >= 2
    ? t(last.first >= first.first ? 'rx.acc.up' : 'rx.acc.down', { from: first.first, to: last.first, since: time.by === 'week' ? t('rx.weekOfLower', { day: fmtShort(first.key) }) : fmtShort(first.key) })
    : t('rx.acc.one', { pct: last.first });
  const weakest = skills[skills.length - 1];
  const skillText = !weakest ? '' : weakest.first >= 80 ? t('rx.skill.allGood') : t(weakest.first < 50 ? 'rx.skill.under50' : 'rx.skill.lowest', { code: weakest.code, pct: weakest.first });
  const top = missed[0];
  const missText = top && (top.topWrong ? t('rx.miss.text', { q: cut(top.prompt, 48), pct: top.first, wrong: top.topWrong, n: top.topWrongCount }) : t('rx.miss.textNoWrong', { q: cut(top.prompt, 48), pct: top.first }));
  const none = week ? roster.filter((s) => !week.daysPlayed.get(s.id)) : [];
  const once = week ? roster.filter((s) => week.daysPlayed.get(s.id) === 1) : [];
  const playText = !week ? '' : none.length || once.length
    ? [none.length ? t('rx.play.none', { names: listNames(none.slice(0, 4).map((s) => s.name)) + (none.length > 4 ? t('rx.more', { n: none.length - 4 }) : '') }) : '', once.length ? t('rx.play.once', { names: listNames(once.slice(0, 4).map((s) => s.name)) + (once.length > 4 ? t('rx.more', { n: once.length - 4 }) : '') }) : ''].filter(Boolean).join(' ')
    : t('rx.play.all');
  const missData = missed.slice(0, 6).map((q) => ({ q: cut(q.prompt, 22), full: q.prompt, first: q.first }));
  const dayData = week ? week.days.map((d, i) => ({ d: fmtWeekday(d), day: d, m: week.minutes[i] })) : [];

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <Stat label={t('rp.answered')} value={answered.toLocaleString()} />
        <Stat label={t('reports.right')} value={`${rightPct(log)}%`} delta={delta('right')} tip={t('rx.tip.right')} />
        <Stat label={t('reports.firstTry')} value={`${firstTryPct(log)}%`} delta={delta('first')} tip={t('rx.tip.first')} />
        <Stat label={t('reports.kept')} value={kept.checked ? `${percent(kept.kept, kept.checked)}%` : t('rp.notYet')} tip={t('rx.tip.kept')} />
        <Stat label={t('rx.threeDays')} value={t('rx.ofN', { n: threePlus, of: roster.length })} />
      </div>
      {/* Cards stack top-aligned in two columns, a gallery with even gaps (owner, 2026-11-30). */}
      <div className="lg:columns-2 gap-3 [&>*]:break-inside-avoid [&>*]:mb-3">
        <ReportCard title={t('rx.accuracy')} tip={t(time.by === 'week' ? 'rx.accuracyTipWeek' : 'rx.accuracyTipDay')}>
          {pts.length < 2 ? <Empty text={t('rx.accuracyOne', { pct: last.first, right: last.right })} /> : <>
            <ChartContainer label={t('rx.accuracyLabel', { from: first.first, to: last.first, n: pts.length })} height={170} config={{ right: { label: t('reports.right'), color: SKY }, first: { label: t('reports.firstTry'), color: GRAPE } }}>
              <LineChart data={pts} margin={{ top: 8, right: 14, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(29,26,51,0.08)" />
                <XAxis dataKey="key" tickFormatter={(k: string) => fmtShort(k)} {...AXIS} />
                <YAxis domain={[0, 100]} ticks={[0, 50, 80, 100]} {...AXIS} />
                <ReferenceLine y={80} stroke={INK} strokeDasharray="4 4" />
                <ChartTooltip content={<ChartTooltipContent labelFormatter={(k) => when(String(k))} />} />
                <Line dataKey="right" stroke="var(--color-right)" strokeWidth={3} dot={{ r: 3.5 }} isAnimationActive={animate} />
                <Line dataKey="first" stroke="var(--color-first)" strokeWidth={3} strokeDasharray="6 4" dot={{ r: 3.5 }} isAnimationActive={animate} />
              </LineChart>
            </ChartContainer>
            <LineKey items={[{ label: t('reports.right'), color: SKY }, { label: t('reports.firstTry'), color: GRAPE, dash: true }, { label: t('rx.goal80'), color: INK, dots: true }]} />
          </>}
          <Takeaway text={accText} action={{ label: t('rx.acc.action'), to: activityLink(realClass) }} />
        </ReportCard>

        <ReportCard title={t('rx.skills')} tip={t('rx.skillsTip')}>
          {skills.length === 0 ? <Empty text={t('rx.skillsEmpty')} action={{ label: t('rx.skillsEmptyAction'), to: '/teacher/sets' }} /> : <>
            <ul className="list-none m-0 p-0 grid gap-2">
              {skills.slice(0, 6).map((s) => (
                <li key={s.code} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 text-sm">
                  <span className="h-7 px-2.5 rounded-pill bg-lavender font-bold inline-flex items-center whitespace-nowrap" title={stdText(s.code)}>{s.code}</span>
                  <span className="font-semibold truncate" title={stdText(s.code)}>{stdText(s.code) ?? t('rx.answeredN', { n: s.answered })}</span>
                  <PctBar pct={s.first} w="6rem" />
                </li>
              ))}
            </ul>
            {skills.length > 6 && <p className="m-0 text-xs font-bold text-muted">{t('rx.skillsMore', { n: skills.length - 6 })}</p>}
            <Takeaway text={skillText} action={weakest.first >= 80 ? { label: t('rx.skill.challenge'), to: '/teacher/sets' } : { label: t('rx.skill.reteach', { code: weakest.code }), icon: <ArrowCounterClockwise weight="bold" size={16} />, to: activityLink(realClass, setWith(weakest.code)) }} />
          </>}
        </ReportCard>

        <ReportCard title={t('rx.missed')} tip={t('rx.missedTip')}>
          <ChartContainer label={t('rx.missedLabel', { q: top.prompt, pct: top.first })} height={missData.length * 34 + 34} config={{ first: { label: t('reports.firstTry'), color: GRAPE } }}>
            <BarChart data={missData} layout="vertical" margin={{ top: 4, right: 40, left: 4, bottom: 0 }}>
              <XAxis type="number" domain={[0, 100]} ticks={[0, 50, 80, 100]} {...AXIS} />
              <YAxis type="category" dataKey="q" width={150} {...AXIS} />
              <ReferenceLine x={80} stroke={INK} strokeDasharray="4 4" />
              <ChartTooltip cursor={{ fill: 'rgba(29,26,51,0.06)' }} content={<ChartTooltipContent labelFormatter={(l) => String(l)} />} />
              <Bar dataKey="first" stroke={INK} strokeWidth={1.5} radius={[0, 6, 6, 0]} barSize={20} isAnimationActive={animate}>
                {missData.map((d) => <Cell key={d.full} fill={bandColor(d.first)} />)}
                <LabelList dataKey="first" position="right" formatter={(v: unknown) => `${v}%`} style={{ fontSize: 12, fontWeight: 700, fill: INK }} />
              </Bar>
            </BarChart>
          </ChartContainer>
          <Takeaway text={missText} action={{ label: t('rx.miss.action'), onClick: () => onSeeQuestion(top.prompt) }} />
        </ReportCard>

        <ReportCard title={t('rx.time')} tip={t('rx.timeTip')}>
          <div className="grid gap-3">
            <ChartContainer label={t('rx.timeLabel', { n: dayData.reduce((s, d) => s + d.m, 0), days: dayData.filter((d) => d.m > 0).length })} height={150} config={{ m: { label: t('rx.minutes'), color: TEAL } }}>
              <BarChart data={dayData} margin={{ top: 16, right: 4, left: -24, bottom: 0 }}>
                <XAxis dataKey="d" interval={0} {...AXIS} /><YAxis allowDecimals={false} {...AXIS} />
                <Bar dataKey="m" fill="var(--color-m)" stroke={INK} strokeWidth={1.5} radius={[6, 6, 0, 0]} isAnimationActive={animate}>
                  <LabelList dataKey="m" position="top" style={{ fontSize: 12, fontWeight: 700, fill: INK }} />
                </Bar>
              </BarChart>
            </ChartContainer>
            {roster.length > 0 && week && (
              <div className="grid gap-1.5">
                <span className="text-[0.8125rem] font-bold text-muted">{t('rx.dots')}</span>
                <ul className="list-none m-0 p-0 flex flex-wrap gap-1.5">
                  {roster.map((s) => {
                    const n = week.daysPlayed.get(s.id) ?? 0;
                    return (
                      <li key={s.id} title={t('rx.dotTitle', { name: s.name, n })} className="w-6 h-6 rounded-full grid place-items-center text-[0.6875rem] font-bold border-[1.5px] border-border" style={{ background: n >= 3 ? BAND.high : n >= 1 ? BAND.mid : 'var(--color-surface)' }}>
                        <span aria-hidden="true">{n}</span><span className="sr-only">{t('rx.dotTitle', { name: s.name, n })}</span>
                      </li>
                    );
                  })}
                </ul>
                <span className="text-xs font-semibold text-muted">{t('rx.dotsKey')}</span>
              </div>
            )}
          </div>
          <Takeaway text={playText} action={none.length || once.length ? { label: t('rx.play.action'), icon: <LinkSimple weight="bold" size={16} />, to: activityLink(realClass) } : undefined} />
        </ReportCard>
      </div>
    </div>
  );
}

// ---------- Activities (owner, 2026-11-30) ----------
// "Activities (showing a list of all created activities, played games, and
// homework -- each should be able to be clicked and open to another view that
// shows all the questions like list items and filters for creating reports by
// student, full class, multiselect group of students ... to export into pdf".
// The list: every activity as played (one set, one game, one way, one day).
// The detail: who (whole class or any students picked), the numbers teachers
// asked for (raw score, percent right, first try, time to answer, tries), the
// question log sortable from least to most accurate, each student's row, and
// Print or save as PDF. Research behind it: first try vs eventual accuracy
// (retrieval practice, Roediger and Karpicke 2006), the most common wrong
// answer (distractor analysis), and time read with accuracy (fast and wrong
// is a guess); competitors show percent and time, rarely first try or the
// wrong answer in plain words (docs/report-research.md).
type QSort = 'least' | 'most' | 'slowest' | 'order';
const MODE_WORD: Record<ActivityRun['mode'], StringKey> = { live: 'rx.way.live', share: 'rx.way.share', solo: 'rx.way.solo', versus: 'rx.way.versus' };
export function ActivityView({ log, students, names, sets, classId, example }: ViewInput) {
  const runs = useMemo(() => activityRuns(log), [log]);
  const [key, setKey] = useState('');
  const run = runs.find((r) => r.key === key);
  if (!runs.length) return <ReportCard title={t('rx.activities')}><p className="font-bold m-0">{t('reports.empty')}</p></ReportCard>;
  if (run) return <ActivityDetail run={run} students={students} names={names} sets={sets} classId={classId} example={example} onBack={() => setKey('')} />;
  return (
    <ul className="list-none m-0 p-0 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label={t('rx.activities')}>
      {runs.map((r) => {
        const xs = answeredOf(r.log);
        const first = firstTryPct(xs);
        return (
          <li key={r.key}>
            <button type="button" onClick={() => setKey(r.key)} className="hover-pop w-full h-full text-left bg-surface border-bold border-border rounded-panel p-4 grid gap-2 content-start" style={{ boxShadow: 'var(--shadow-sticker)' }}>
              <span className="flex items-center gap-2 text-xs font-bold text-muted"><span className="px-2 min-h-6 inline-flex items-center rounded-pill bg-butter border-thin border-border text-text">{t(MODE_WORD[r.mode])}</span>{fmtLong(r.day)}</span>
              <b className="font-heading text-lg leading-snug break-words">{names.set(r.setId)}</b>
              <span className="text-sm font-semibold text-muted">{names.game(r.gameId)} · {t('rx.players', { count: r.players })} · {t('rx.answers', { count: xs.length })}</span>
              <span className="flex items-center gap-2 text-sm font-bold"><PctBar pct={first} w="6rem" />{t('rx.firstShort')}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function ActivityDetail({ run, names, sets, classId, example, onBack }: Omit<ViewInput, 'log'> & { run: ActivityRun; onBack: () => void }) {
  const players = useMemo(() => [...new Set(run.log.map((e) => e.studentId).filter(Boolean) as string[])], [run]);
  const [who, setWho] = useState<string[]>([]);
  const [sort, setSort] = useState<QSort>('least');
  const shown = who.length ? run.log.filter((e) => e.studentId && who.includes(e.studentId)) : run.log;
  const done = answeredOf(shown);
  const right = done.filter((e) => e.outcome === 'right').length;
  const firstCount = done.filter(isFirstTry).length;
  const secs = (xs: QuestionLogEntry[]) => (xs.length ? Math.round(xs.reduce((n, e) => n + e.ms, 0) / xs.length / 100) / 10 : 0);
  const tries = (xs: QuestionLogEntry[]) => (xs.length ? Math.round((xs.reduce((n, e) => n + Math.max(1, e.tries.length), 0) / xs.length) * 10) / 10 : 0);
  const set = sets.find((x) => x.id === run.setId);
  const inSet = new Map((set?.questions ?? []).map((q, i) => [q.prompt, i]));
  const qs = questionStats(shown).map((q) => ({ ...q, tries: tries(done.filter((e) => e.prompt === q.prompt)) }));
  const sorted = [...qs].sort((a, b) => sort === 'least' ? a.first - b.first || a.right - b.right : sort === 'most' ? b.first - a.first : sort === 'slowest' ? b.avgSeconds - a.avgSeconds : (inSet.get(a.prompt) ?? 999) - (inSet.get(b.prompt) ?? 999));
  const kids = studentStats(shown).map((k) => ({ ...k, secs: secs(answeredOf(shown).filter((e) => e.studentId === k.id)) }));
  const hardest = [...qs].sort((a, b) => a.first - b.first)[0];
  const realClass = example ? '' : classId || run.log.find((e) => e.classroomId)?.classroomId || '';
  const whoLabel = who.length === 0 ? t('rx.who.all') : who.length === 1 ? names.student(who[0]) : t('rx.who.some', { count: who.length });
  function print() {
    document.body.classList.add('printing-activity');
    const done = () => { document.body.classList.remove('printing-activity'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }
  const tiles: [string, string, string?][] = [
    [t('rx.t.raw'), t('rx.rightOf', { n: right, of: done.length })],
    [t('rx.t.pct'), `${percent(right, done.length)}%`, t('rx.t.pctTip')],
    [t('rx.t.first'), `${percent(firstCount, done.length)}%`, t('rx.t.firstTip')],
    [t('rx.t.time'), `${secs(done)}s`, t('rx.t.timeTip')],
    [t('rx.t.tries'), String(tries(done)), t('rx.t.triesTip')],
  ];
  return (
    <div className="grid gap-4 activity-print">
      <div className="flex flex-wrap items-center gap-3 no-print">
        <button type="button" onClick={onBack} className={buttonClasses('secondary', '', 'sm')}><ArrowLeft weight="bold" size={16} />{t('rx.allActivities')}</button>
        <span className="flex-1" />
        {run.setId && <ActionButton a={{ label: t('rx.playAgain'), icon: <ArrowCounterClockwise weight="bold" size={16} />, to: activityLink(realClass, run.setId) }} main={false} />}
        <button type="button" onClick={print} className={buttonClasses('main', '', 'sm')}><Printer weight="bold" size={16} />{t('rp.print')}</button>
      </div>
      <header className="grid gap-0.5">
        <h2 className="font-heading font-bold text-2xl m-0 break-words">{names.set(run.setId)}</h2>
        <p className="m-0 font-semibold text-muted">{names.game(run.gameId)} · {t(MODE_WORD[run.mode])} · {fmtLong(run.day)} · {whoLabel}</p>
      </header>
      {players.length > 0 && (
        <div role="group" aria-label={t('rx.who')} className="flex flex-wrap items-center gap-1.5 no-print">
          <button type="button" aria-pressed={who.length === 0} onClick={() => setWho([])} className={`min-h-9 px-3 rounded-pill border-std text-sm font-bold ${who.length === 0 ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>{t('rx.who.all')}</button>
          {players.map((id) => {
            const on = who.includes(id);
            return <button key={id} type="button" aria-pressed={on} onClick={() => setWho(on ? who.filter((x) => x !== id) : [...who, id])} className={`min-h-9 px-3 rounded-pill border-std text-sm font-bold inline-flex items-center gap-1 ${on ? 'bg-mint border-border' : 'bg-surface border-border-soft'}`}>{on && <CheckCircle weight="fill" size={14} aria-hidden="true" />}{names.student(id)}</button>;
          })}
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {tiles.map(([label, v, tip]) => <Stat key={label} label={label} value={v} tip={tip} />)}
      </div>
      {hardest && hardest.first < 80 && (
        <Takeaway text={hardest.topWrong ? t('rx.d.hardest', { q: hardest.prompt, pct: hardest.first, wrong: hardest.topWrong, n: hardest.topWrongCount }) : t('rx.d.hardestNoWrong', { q: hardest.prompt, pct: hardest.first })} />
      )}
      <ReportCard title={t('rx.d.questions')} tip={t('rx.perQuestionTip')} right={
        <label className="flex items-center gap-2 text-sm font-bold no-print">{t('rx.d.sort')}
          <select value={sort} onChange={(e) => setSort(e.target.value as QSort)} className={fieldClasses('sm')}>
            {(['least', 'most', 'slowest', 'order'] as QSort[]).map((k) => <option key={k} value={k}>{t(`rx.d.sort.${k}` as StringKey)}</option>)}
          </select>
        </label>}>
        <ol className="list-none m-0 p-0 grid">
          {sorted.map((q, i) => (
            <li key={q.prompt} className={`grid gap-x-4 gap-y-1 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto] items-center ${i ? 'border-t border-border-soft' : ''}`}>
              <div className="grid gap-0.5 min-w-0">
                <b className="break-words">{q.prompt}</b>
                <span className="text-sm font-semibold text-muted break-words">{t('rx.d.answer')}: {q.answer}{q.topWrong ? ` · ${t('rx.d.wrong', { wrong: q.topWrong, n: q.topWrongCount })}` : ''}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold tabular-nums">
                <span className="inline-flex items-center gap-1.5" title={t('reports.firstTryCount')}><PctBar pct={q.first} w="4rem" /></span>
                <span title={t('rx.afterRetry')}>{t('rx.d.right', { pct: q.right })}</span>
                <span title={t('rp.avg')}>{q.avgSeconds}s</span>
                <span title={t('rx.t.tries')}>{t('rx.d.tries', { n: q.tries })}</span>
                <span className="text-muted">{t('rx.answers', { count: q.answered })}</span>
              </div>
            </li>
          ))}
        </ol>
      </ReportCard>
      {kids.length > 0 && (
        <ReportCard title={t('rx.perStudent')} tip={t('rx.perStudentTip')}>
          <table className="w-full text-sm border-collapse">
            <caption className="sr-only">{t('rx.perStudent')}</caption>
            <thead><tr className="text-left text-[0.8125rem] text-muted">{[t('rp.student'), t('rx.t.raw'), t('rx.t.pct'), t('rx.t.first'), t('rx.t.time'), t('rx.d.slip')].map((h) => <th key={h} scope="col" className="font-bold pb-1 pr-3 whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {kids.map((k) => (
                <tr key={k.id} className="border-t border-border-soft">
                  <th scope="row" className="py-1.5 pr-3 text-left font-bold">{names.student(k.id)}</th>
                  <td className="pr-3 font-semibold tabular-nums whitespace-nowrap">{t('rx.rightOf', { n: k.right, of: k.answered })}</td>
                  <td className="pr-3 font-bold tabular-nums">{percent(k.right, k.answered)}%</td>
                  <td className="pr-3"><PctBar pct={k.first} w="3.5rem" /></td>
                  <td className="pr-3 font-semibold tabular-nums">{k.secs}s</td>
                  <td className="font-semibold break-words">{k.slip ? `${k.slip.answer} (${k.slip.prompt})` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ReportCard>
      )}
    </div>
  );
}


