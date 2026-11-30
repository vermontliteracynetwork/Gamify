import { useCrumbLabel } from '../ui/Breadcrumbs';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CalendarCheck, Copy, GearSix, Minus, Plus, QrCode, SquaresFour, Trash, TrendDown, TrendUp, UploadSimple, UsersThree } from '@phosphor-icons/react';
import { GameCover } from '../games/covers';
import type { StringKey } from '../i18n/en';
import { TIERS } from '../config';
import { data, newId } from '../data';
import { useAsync, useMySets, useTier } from '../data/hooks';
import { LIBRARY } from '../data/library';
import { ALL_MODES, type PlayMode, type QuestionLogEntry, type SetAssignment, type Student } from '../data/types';
import { ModeBadge, SHOWN_MODES } from '../games/ModeBadge';
import { t } from '../i18n';
import PinGate from '../settings/PinGate';
import { DEFAULT_SETTINGS } from '../settings/settings';
import { avatarOf, isUploadedAvatar, newPicturePassword, PICTURES } from '../student/pictures';
import Avatar from '../student/Avatar';
import { imageFileToDataUrl } from '../ui/imageFile';
import { useMadeThemes } from '../theme/made';
import { themesFor } from '../theme/library';
import { GAMES } from '../games/registry';
import { Slider, Toggle } from '../ui/fields';
import { Button, buttonClasses, IconButton, PageHeader, Panel, Tabs } from '../ui/kit';
import TeacherNav from '../ui/TeacherNav';
import { readOnlyIds } from '../data/downgrade';
import { LimitNote, UpgradeButton } from '../billing/Upgrade';
import SharedDialog from '../ui/Dialog';
import { supportsText, trend } from './reportDoc';
import { Chip, FirstTryBar, firstTry, fmtDay, lastDay, PortalCard } from './portalParts';
import type { GameTheme } from '../theme/types';

// No Groups and no class progress report (owner, 2026-11-30: "remove groups entirely", "remove total class progress report entirely").
// No Ways to play tab (owner, 2026-11-30): there is no student side to hide modes on.
type Tab = 'students' | 'assignments';
const TABS: Tab[] = ['students', 'assignments'];

// One classroom, in the approved teacher portal look (/brand?tab=teacher,
// view 3b, 2026-11-25): the roster as a scannable table (picture, hidden
// PIN, supports as chips, last played, right on first try, trend), small
// groups beside it, then the report, assigned sets and ways to play.
// Avatar + PIN sign-in and per-student accommodations sit behind the teacher
// PIN. On Free there are no classes (teacher, 2026-10-26): this page is the
// teacher's one student list, "My students".
export default function ClassPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => (TABS as string[]).includes(params.get('tab') ?? '') ? params.get('tab') as Tab : 'students');
  const { value: classes = [] } = useAsync(() => data.listClassrooms());
  const { value: students = [], reload: reloadStudents } = useAsync(() => data.listStudents(id), [id]);
  const { value: assignments = [], reload: reloadAssignments } = useAsync(() => data.listAssignments(id), [id]);
  const { value: log = [] } = useAsync(() => data.listQuestionLog({ classroomId: id }), [id]);
  const classroom = classes.find((c) => c.id === id);
  const tier = useTier();
  // Downgrade rules: classes past the plan limit stay, read-only.
  const frozen = readOnlyIds(classes, TIERS[tier].classrooms).has(id);
  const free = !TIERS[tier].hasClasses;
  const [confirmDelete, setConfirmDelete] = useState(false);
  useCrumbLabel(classroom?.name);
  // Free has no class or student list (owner, 2026-11-26): students type a
  // name or roll a random one every time they play.
  if (!TIERS[tier].studentList) return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24">
      <TeacherNav />
      <PageHeader title={t('roster.title')} />
      <Panel className="grid gap-3 justify-items-start">
        <p className="font-bold text-lg">{t('roster.freeText')}</p>
        <UpgradeButton suggest="plus" />
      </Panel>
    </main>
  );
  if (!classroom) return null;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24">
      <TeacherNav />
      {/* No class join codes (teacher, 2026-10-31): students get in with a game code or link. */}
      <PageHeader title={free ? t('roster.title') : classroom.name}
        actions={<>
          <Link to={`/teacher/activity?class=${id}`} className={buttonClasses('main')}><Plus weight="bold" size={18} />{t('teacherNav.create')}</Link>
        </>} />
      <Tabs label={t('class.tabs')} value={tab} onChange={(v) => setTab(v)} options={[
        { id: 'students', label: t('class.tab.students') }, { id: 'assignments', label: t('class.tab.assignments') },
      ]} />
      {frozen && <LimitNote className="mb-4">{t('class.frozen')}</LimitNote>}
      <fieldset disabled={frozen} className="contents">
      {tab === 'students' && <StudentsTab classroomId={id} students={students} reload={reloadStudents} log={log} />}
      {tab === 'assignments' && <AssignmentsTab classroomId={id} assignments={assignments} reload={reloadAssignments} />}
      </fieldset>
      {!free && <div className="mt-8">
        {confirmDelete ? (
          <Panel className="grid gap-2">
            <p className="font-bold">{t('class.deleteConfirm', { name: classroom.name })}</p>
            <div className="flex gap-2">
              <Button variant="danger" onClick={async () => { await data.deleteClassroom(id); navigate('/teacher/classes'); }}><Trash weight="bold" size={18} />{t('class.deleteYes')}</Button>
              <Button onClick={() => setConfirmDelete(false)}>{t('class.keep')}</Button>
            </div>
          </Panel>
        ) : <Button variant="ghost" onClick={() => setConfirmDelete(true)}><Trash weight="bold" size={18} />{t('class.delete')}</Button>}
      </div>}
    </main>
  );
}

// The supports a student has, one chip each ("3 tries", "Listen").
// Each tool is its own short chip (owner, 2026-11-30: no long chip that runs off the page).
export function supportChips(s: Student): string[] {
  return supportsText(s).split('; ').flatMap((part) => part.split(/,\s+(?![^(]*\))/)).map((x) => x.trim()).filter(Boolean);
}
// The roster shows a few chips and a "+N" chip that names the rest on hover and to screen readers.
const SHOWN_CHIPS = 3;

function TrendMark({ entries }: { entries: QuestionLogEntry[] }) {
  const tr = trend(entries);
  const label = t(`rp.trend.${tr}`);
  if (tr === 'up') return <TrendUp weight="bold" size={18} color="var(--color-success-ink)" role="img" aria-label={label} />;
  if (tr === 'down') return <TrendDown weight="bold" size={18} color="var(--color-error)" role="img" aria-label={label} />;
  if (tr === 'steady') return <Minus weight="bold" size={18} className="text-muted" role="img" aria-label={label} />;
  return <span role="img" aria-label={label} className="font-bold text-muted">-</span>;
}

function StudentsTab({ classroomId, students, reload, log }: { classroomId: string; students: Student[]; reload: () => void; signInThemeId?: string; log: QuestionLogEntry[] }) {
  const look: GameTheme | undefined = undefined;
  const tier = useTier();
  const limit = TIERS[tier].studentsPerClassroom;
  const [names, setNames] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [asking, setAsking] = useState<Student | null>(null);
  const [picking, setPicking] = useState<Student | null>(null);
  // The paste box waits behind Add students once the class has names
  // (approved /brand "3b", 2026-11-25); an empty class shows it right away.
  const [adding, setAdding] = useState(false);
  const toAdd = names.split('\n').map((n) => n.trim()).filter(Boolean);
  const room = Number.isFinite(limit) ? limit - students.length : Infinity;
  const sorted = [...students].sort((a, b) => a.name.localeCompare(b.name));

  async function add() {
    const taken = students.map((s) => s.picturePassword);
    // Each new student gets the built-in picture used least so far.
    const uses = new Map(PICTURES.map((p) => [p.id, students.filter((s) => avatarOf(s) === p.id).length]));
    for (const name of toAdd.slice(0, room)) {
      const pw = newPicturePassword(taken);
      taken.push(pw);
      const avatar = [...uses.entries()].sort((a, b) => a[1] - b[1])[0][0];
      uses.set(avatar, (uses.get(avatar) ?? 0) + 1);
      await data.saveStudent({ id: newId('stu'), classroomId, name: name.slice(0, 30), picturePassword: pw, avatar });
    }
    setNames('');
    setAdding(false);
    reload();
  }
  function openSettings(s: Student) { if (unlocked) setEditing(s); else setAsking(s); }

  return (
    <div className="grid gap-4 mb-4">
      <div className="grid gap-4 items-start">
        <PortalCard labelledBy="roster-title" title={t('class.studentCount', { count: students.length })} tip={t('class.rosterTip')}
          right={<>
            <Button size="sm" onClick={() => { if (students.length) setAdding(true); else document.getElementById('student-names')?.focus(); }}><Plus weight="bold" size={16} />{t('class.addStudentsShort')}</Button>
          </>}>
          {students.length === 0 ? <p className="font-bold">{t('class.noStudents')}</p> : (
            // Never cut off (owner, 2026-11-30): no hidden side scroll; the
            // supports column wraps and every button stays in view.
            <div className="-mx-1 px-1">
              <table className="w-full text-sm border-collapse">
                <caption className="sr-only">{t('class.rosterCaption')}</caption>
                <thead>
                  <tr className="text-left text-[0.8125rem] text-muted">
                    <th scope="col" className="font-bold pb-1.5 pr-2">{t('rp.student')}</th>
                    <th scope="col" className="font-bold pb-1.5 pr-2">{t('reports.supports')}</th>
                    <th scope="col" className="font-bold pb-1.5 pr-2 hidden md:table-cell whitespace-nowrap">{t('rp.last')}</th>
                    <th scope="col" className="font-bold pb-1.5 pr-2 whitespace-nowrap">{t('rp.firstTry')}</th>
                    <th scope="col" className="font-bold pb-1.5 pr-2 hidden sm:table-cell whitespace-nowrap">{t('rp.trend')}</th>
                    <th scope="col" className="pb-1.5"><span className="sr-only">{t('class.actions')}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((s) => {
                    const mine = log.filter((e) => e.studentId === s.id);
                    const ft = firstTry(mine);
                    const chips = supportChips(s);
                    return (
                      <tr key={s.id} className="border-t border-border-soft">
                        <th scope="row" className="py-1.5 pr-2 text-left font-bold">
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            <button type="button" onClick={() => setPicking(s)} aria-label={t('class.avatarFor', { name: s.name })} className="rounded-full active:scale-95 shrink-0"><Avatar avatar={avatarOf(s)} theme={look} size={36} /></button>
                            <Link to={`/teacher/classes/${classroomId}/students/${s.id}`} className="text-text underline-offset-2 hover:underline break-words">{s.name}</Link>
                          </span>
                        </th>
                        <td className="pr-2 py-1 w-full"><span className="flex flex-wrap gap-1">{chips.slice(0, SHOWN_CHIPS).map((c) => <Chip key={c} bg="var(--blue-crystal)">{c}</Chip>)}{chips.length > SHOWN_CHIPS && <span title={chips.slice(SHOWN_CHIPS).join(', ')} aria-label={chips.slice(SHOWN_CHIPS).join(', ')}><Chip bg="var(--surface-2)">+{chips.length - SHOWN_CHIPS}</Chip></span>}</span></td>
                        <td className="pr-2 font-semibold whitespace-nowrap hidden md:table-cell">{fmtDay(lastDay(mine)) || <span className="text-muted">{t('class.notYet')}</span>}</td>
                        <td className="pr-2">{ft.answered ? <FirstTryBar pct={ft.pct} label={t('classes.firstTryIs', { pct: ft.pct })} /> : <span className="text-muted font-semibold">-</span>}</td>
                        <td className="pr-2 hidden sm:table-cell"><TrendMark entries={mine} /></td>
                        <td className="py-1 whitespace-nowrap">
                          <span className="flex items-center justify-end gap-1">
                            <Link to={`/teacher/classes/${classroomId}/students/${s.id}`} aria-label={t('cv.openStudent', { name: s.name })} className="font-bold text-sm text-[var(--grape-deep)] px-1.5 min-h-9 inline-flex items-center hover:underline">{t('class.open')}</Link>
                            <IconButton label={t('class.supportsFor', { name: s.name })} onClick={() => openSettings(s)} className="!w-9 !h-9"><GearSix weight="bold" size={18} /></IconButton>
                            <IconButton label={t('class.remove', { name: s.name })} onClick={async () => { await data.deleteStudent(s.id); reload(); }} className="!w-9 !h-9 bg-surface"><Trash weight="bold" size={18} /></IconButton>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {students.length > 0 && <p className="mt-2 text-[0.8125rem] font-bold text-muted">{t('class.sortedByName')}{Number.isFinite(limit) && <> · {t('class.studentLimit', { count: students.length, limit })}</>}</p>}
        </PortalCard>
      </div>
      {(() => {
        const box = (
          <div className="grid gap-2">
        <label htmlFor="student-names" className="font-bold">{t('class.addStudents')}</label>
        <textarea autoFocus={adding} id="student-names" value={names} onChange={(e) => setNames(e.target.value)} rows={3} placeholder={t('class.namesPlaceholder')}
          className="px-3 py-2 rounded-input border-std border-border font-bold" />
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="main" disabled={toAdd.length === 0 || room <= 0} onClick={() => void add()}><Plus weight="bold" size={18} />{t('class.add', { count: Math.min(toAdd.length, room) })}</Button>
          <p className="font-bold text-sm">{Number.isFinite(limit) ? t('class.studentLimit', { count: students.length, limit }) : t('class.studentCount', { count: students.length })}</p>
        </div>
        {toAdd.length > room && <div className="flex flex-wrap items-center gap-2"><p className="font-bold text-sm">{t('class.overLimit', { limit })}</p><UpgradeButton className="min-h-10 px-3 text-sm" /></div>}
          </div>
        );
        if (students.length === 0) return <Panel>{box}</Panel>;
        return adding && <Dialog title={t('class.addStudentsShort')} onClose={() => setAdding(false)}>{box}</Dialog>;
      })()}
      {asking && (
        <Dialog title={t('class.supportsFor', { name: asking.name })} onClose={() => setAsking(null)}>
          <PinGate onUnlock={() => { setUnlocked(true); setEditing(asking); setAsking(null); }} />
        </Dialog>
      )}
      {editing && <SupportsDialog student={editing} onClose={() => { setEditing(null); reload(); }} />}
      {picking && <AvatarDialog student={picking} others={students.filter((x) => x.id !== picking.id)} look={look} onClose={() => { setPicking(null); reload(); }} />}
    </div>
  );
}

// A student's avatar and PIN (teacher, 2026-10-26): a built-in picture on
// every plan, or an uploaded picture on Pro (owner, 2026-11-26: custom
// sign-in pictures are Pro; no PIN sign-in at all).
export function AvatarDialog({ student, others, look, onClose }: { student: Student; others: Student[]; look?: Parameters<typeof Avatar>[0]['theme']; onClose: () => void }) {
  const tier = useTier();
  const [avatar, setAvatar] = useState(avatarOf(student));
  const [problem, setProblem] = useState('');
  void others;
  async function upload(file: File) {
    try { setAvatar(await imageFileToDataUrl(file, 256)); setProblem(''); } catch (e) { setProblem((e as Error).message); }
  }
  async function save() {
    await data.saveStudent({ ...student, avatar });
    onClose();
  }
  return (
    <Dialog title={t('class.avatarFor', { name: student.name })} onClose={onClose}>
      <div className="flex items-center gap-3"><Avatar avatar={avatar} theme={look} size={80} /><p className="font-bold">{t('class.avatarHint')}</p></div>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2" role="radiogroup" aria-label={t('class.avatarPick')}>
        {PICTURES.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={avatar === p.id} aria-label={p.id} onClick={() => setAvatar(p.id)}
            className={`rounded-full p-1 ${avatar === p.id ? 'bg-butter ring-[3px] ring-border' : ''}`}><Avatar avatar={p.id} theme={look} size={52} /></button>
        ))}
      </div>
      {!TIERS[tier].customPictures ? (
        <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold">{t('class.avatarUploadPro')}</p><UpgradeButton suggest="pro" className="min-h-10 px-3 text-sm" /></div>
      ) : (
        <label className={buttonClasses('secondary', 'justify-self-start cursor-pointer')}>
          <UploadSimple weight="bold" size={18} />{isUploadedAvatar(avatar) ? t('class.avatarReplace') : t('class.avatarUpload')}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
        </label>
      )}
      <p className="min-h-6 font-bold text-error" role="alert">{problem}</p>
      <Button variant="main" onClick={() => void save()}>{t('class.avatarSave')}</Button>
    </Dialog>
  );
}

// The shared pop-up box (src/ui/Dialog), with this page's close words.
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return <SharedDialog title={title} onClose={onClose} closeLabel={t('class.close')}>{children}</SharedDialog>;
}

// Per-student accommodations (IEP-style), applied when they sign in.
export function SupportsDialog({ student, onClose }: { student: Student; onClose: () => void }) {
  const base = { readFirstSeconds: DEFAULT_SETTINGS.readFirstSeconds, triesPerQuestion: DEFAULT_SETTINGS.triesPerQuestion, shuffleAnswers: DEFAULT_SETTINGS.shuffleAnswers, tools: DEFAULT_SETTINGS.tools };
  const [a, setA] = useState({ ...base, ...student.accommodations, tools: { ...base.tools, ...student.accommodations?.tools } });
  const [modes, setModes] = useState<PlayMode[]>(student.allowedModes ?? ALL_MODES);
  async function save() {
    await data.saveStudent({ ...student, accommodations: a, allowedModes: modes.length === ALL_MODES.length ? undefined : modes });
    onClose();
  }
  return (
    <Dialog title={t('class.supportsFor', { name: student.name })} onClose={onClose}>
      <Slider label={t('settings.readFirst')} min={0} max={10} value={a.readFirstSeconds} show={(v) => (v === 0 ? t('settings.off') : `${v}s`)} onChange={(v) => setA({ ...a, readFirstSeconds: v })} />
      <Slider label={t('settings.tries')} min={1} max={4} value={a.triesPerQuestion} onChange={(v) => setA({ ...a, triesPerQuestion: v as 1 | 2 | 3 | 4 })} />
      <Toggle label={t('settings.shuffle')} value={a.shuffleAnswers} onChange={(v) => setA({ ...a, shuffleAnswers: v })} />
      <p className="font-bold">{t('class.tools')}</p>
      {(Object.keys(a.tools) as (keyof typeof a.tools)[]).map((k) => (
        <Toggle key={k} label={t(`tool.${k}`)} value={a.tools[k]} onChange={(v) => setA({ ...a, tools: { ...a.tools, [k]: v } })} />
      ))}
      <p className="font-bold">{t('class.studentModes')}</p>
      <div className="flex flex-wrap gap-2">
        {SHOWN_MODES.map((m) => (
          <button key={m} type="button" role="checkbox" aria-checked={modes.includes(m)} onClick={() => { const ms: PlayMode[] = m === 'solo' ? ['solo', 'versus'] : [m]; setModes(modes.includes(m) ? modes.filter((x) => !ms.includes(x)) : [...new Set([...modes, ...ms])]); }}
            className={`rounded-pill ${modes.includes(m) ? '' : 'opacity-40'}`}><ModeBadge mode={m} /></button>
        ))}
      </div>
      <Button variant="main" onClick={() => void save()}>{t('class.saveSupports')}</Button>
    </Dialog>
  );
}

// Assignments (owner, 2026-11-30: "remove assigned sets and assigned themes as
// currently designed ... add a tab instead that says Assignments that shows
// the create an activity style assignments. homework links should have a home
// within assignments"). Everything the class plays later, made in Create an
// Activity with this class: homework, a game with a code, a game for each
// student, or a choice board, each with its game, questions, theme, dates and
// link. Games played right now (this device, a live lobby) are not kept here.
const KIND_ICON = { homework: CalendarCheck, code: QrCode, each: UsersThree, board: SquaresFour } as const;
function AssignmentsTab({ classroomId, assignments, reload }: { classroomId: string; assignments: SetAssignment[]; reload: () => void }) {
  const { value: mine = [] } = useMySets();
  const { themes: made } = useMadeThemes();
  const sets = useMemo(() => [...mine, ...LIBRARY], [mine]);
  const [copied, setCopied] = useState('');
  const setName = (sid: string) => (sets.find((x) => x.id === sid)?.name || t('sets.untitled')).replace(/^Example:\s*/i, '');
  const gameName = (g: string) => GAMES.find((x) => x.id === g)?.name ?? g;
  const themeName = (g: string | undefined, id: string) => (g ? themesFor(g, made).find((th) => th.id === id)?.name : undefined) ?? 'Classic';
  const day = (d?: string) => (d ? new Date(d.length > 10 ? d : `${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '');
  const list = [...assignments].sort((a, b) => (b.createdAt ?? b.startsOn ?? '').localeCompare(a.createdAt ?? a.startsOn ?? ''));
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-heading font-bold text-2xl m-0 flex-1 min-w-0">{t('asg.title', { count: assignments.length })}</h2>
        <Link to={`/teacher/activity?class=${classroomId}`} className={buttonClasses('main')}><Plus weight="bold" size={18} />{t('asg.new')}</Link>
      </div>
      {list.length === 0 ? (
        <Panel className="grid gap-2 justify-items-start">
          <p className="font-bold text-lg m-0">{t('asg.none')}</p>
        </Panel>
      ) : (
        <ul className="list-none m-0 p-0 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => {
            const kind = a.kind ?? 'code';
            const Icon = KIND_ICON[kind];
            const games = a.gameIds ?? (a.gameId ? [a.gameId] : []);
            const title = kind === 'board' || games.length > 1 ? t('asg.boardTitle', { count: games.length }) : games[0] ? gameName(games[0]) : setName(a.setId);
            const link = a.code ? `${window.location.origin}/join/${a.code}` : '';
            return (
              <li key={a.id} className="bg-surface border-bold border-border rounded-panel overflow-hidden flex flex-col min-w-0" style={{ boxShadow: 'var(--shadow-sticker)' }}>
                {games[0] && <GameCover gameId={games[0]} className="aspect-[16/9] border-b-[2.5px] border-border" />}
                <div className="p-4 grid gap-2 flex-1 content-start min-w-0">
                  <span className="justify-self-start inline-flex items-center gap-1.5 rounded-pill border-std border-border bg-butter px-2.5 min-h-8 text-sm font-bold"><Icon weight="bold" size={16} aria-hidden="true" />{t(`asg.kind.${a.kind ? kind : 'set'}` as StringKey)}</span>
                  <h3 className="font-heading font-bold text-xl leading-tight m-0 break-words">{title}</h3>
                  <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
                    <dt className="font-bold text-muted">{t('asg.questions')}</dt><dd className="m-0 font-semibold break-words">{setName(a.setId)}</dd>
                    {kind === 'board' && games.length > 0 && <><dt className="font-bold text-muted">{t('asg.games')}</dt><dd className="m-0 font-semibold break-words">{games.map(gameName).join(', ')}</dd></>}
                    <dt className="font-bold text-muted">{t('asg.theme')}</dt><dd className="m-0 font-semibold break-words">{a.themeIds?.length ? a.themeIds.map((id) => themeName(games[0], id)).join(', ') : 'Classic'}</dd>
                    <dt className="font-bold text-muted">{t('asg.who')}</dt><dd className="m-0 font-semibold">{t('class.wholeClass')}</dd>
                    {a.endsOn && <><dt className="font-bold text-muted">{t('asg.due')}</dt><dd className="m-0 font-semibold">{day(a.endsOn)}</dd></>}
                    {a.createdAt && <><dt className="font-bold text-muted">{t('asg.made')}</dt><dd className="m-0 font-semibold">{day(a.createdAt)}</dd></>}
                    {a.code && <><dt className="font-bold text-muted">{t('asg.code')}</dt><dd className="m-0 font-display tracking-[0.15em] text-lg">{a.code}</dd></>}
                  </dl>
                </div>
                <div className="px-4 pb-4 flex flex-wrap items-center gap-2">
                  {link && <Button size="sm" onClick={() => { void navigator.clipboard?.writeText(link).catch(() => undefined); setCopied(a.id); }}><Copy weight="bold" size={16} />{copied === a.id ? t('asg.copied') : t('host.copyLink')}</Button>}
                  <IconButton label={t('asg.remove', { name: title })} className="ml-auto" onClick={async () => { await data.deleteAssignment(a.id); reload(); }}><Trash weight="bold" size={18} /></IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// The class's students in a row of name chips under the class name; each one
// opens that student's page (teacher, 2026-11-16). The current one is lit.
export function StudentStrip({ classId, students, current, look }: { classId: string; students: Student[]; current?: string; look?: GameTheme }) {
  if (!students.length) return null;
  return (
    <nav aria-label={t('cv.allStudents')} className="flex flex-wrap gap-2 mb-5">
      {[...students].sort((a, b) => a.name.localeCompare(b.name)).map((s) => (
        <Link key={s.id} to={`/teacher/classes/${classId}/students/${s.id}`} aria-current={s.id === current ? 'page' : undefined} aria-label={t('cv.openStudent', { name: s.name })}
          className={`inline-flex items-center gap-1.5 min-h-10 pl-1 pr-3 rounded-pill border-std font-bold text-sm no-underline text-text hover-pop ${s.id === current ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>
          <Avatar avatar={avatarOf(s)} theme={look} size={30} />{s.name}
        </Link>
      ))}
    </nav>
  );
}

