import { useMemo, useState } from 'react';
import { ArrowCounterClockwise, CaretLeft, CaretRight, Check, Copy, PencilSimple, X } from '@phosphor-icons/react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { data, newId } from '../../data';
import { useAsync } from '../../data/hooks';
import { t } from '../../i18n';
import type { StringKey } from '../../i18n/en';
import Dialog from '../../ui/Dialog';
import { Button, Tabs, fieldClasses } from '../../ui/kit';
import { AXIS, ChartContainer, ChartTooltip, ChartTooltipContent, useChartAnimate } from '../../ui/chart';
import { ACTIVITY, CAMPAIGNS, PLATFORMS, POSTS, shownStatus, teamExport, type Decision, type Format, type OwnerIdea, type Post } from './plan';
import { publishState, withEdits, withMoves, type Edits, type Moves } from './autopost';
import VisualPlanner, { Publishing, StateTag } from './VisualPlanner';
import PlatformFrame from './PlatformFrame';
import EmailDesigner from './EmailDesigner';
import { DEFAULT_RHYTHM, LAUNCH_WEEK, rhythmWith, type Rhythm, type RhythmEdits } from './rhythm';
import { buildReport, dailyRange, weeklyRange, type Report } from './reports';

// The content planner on the developer dashboard (owner's rule, 2026-11-24):
// everything the marketing team does, in one place, and only the owner says
// yes. Redesigned as her agency's client portal (owner, 2026-12-06, queue 325:
// "much simpler ... make the spacing larger, the design more minimalist ...
// like the ai team I am working with is the marketing agency I've hired,
// sharing posts with me for approval"): one request at a time, each post in
// the frame it will have on the platform. Her decisions, moves, edits, rhythm
// and ideas save with her settings; "Copy for the team" hands them on.
type View = 'ok' | 'calendar' | 'rhythm' | 'email' | 'reports' | 'campaigns' | 'publishing' | 'team';
const DECISIONS_KEY = 'marketing-decisions';
const IDEAS_KEY = 'marketing-ideas';
const MOVES_KEY = 'marketing-moves';
const EDITS_KEY = 'marketing-edits';
const RHYTHM_KEY = 'marketing-rhythm';
// Written by the server publisher once an account is connected (docs/marketing-autopost.md).
const CONNECTED_KEY = 'marketing-connections';

const platform = (id: Post['platform'] | 'email') => PLATFORMS.find((p) => p.id === id) ?? { id, label: t('mkt.email'), color: 'var(--pastel-butter)' };
const longDay = (p: Post) => new Date(`${p.date}T${p.time}`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

export default function MarketingCard() {
  const { value: saved, reload } = useAsync(() => data.getSetting<Record<string, Decision>>(DECISIONS_KEY));
  const { value: savedIdeas, reload: reloadIdeas } = useAsync(() => data.getSetting<OwnerIdea[]>(IDEAS_KEY));
  const { value: savedMoves, reload: reloadMoves } = useAsync(() => data.getSetting<Moves>(MOVES_KEY));
  const { value: savedEdits, reload: reloadEdits } = useAsync(() => data.getSetting<Edits>(EDITS_KEY));
  const { value: savedRhythm, reload: reloadRhythm } = useAsync(() => data.getSetting<RhythmEdits>(RHYTHM_KEY));
  const { value: savedConnected } = useAsync(() => data.getSetting<Record<string, boolean>>(CONNECTED_KEY));
  const moves = useMemo(() => savedMoves ?? {}, [savedMoves]);
  const edits = useMemo(() => savedEdits ?? {}, [savedEdits]);
  const connected = savedConnected ?? {};
  const decisions = saved ?? {};
  const ideas = savedIdeas ?? [];
  // Every post as she last left it: the team's draft, then her edits and moves.
  const posts = useMemo(() => withMoves(withEdits(POSTS, edits), moves), [edits, moves]);
  const [view, setView] = useState<View>('ok');
  const [open, setOpen] = useState<{ id: string; edit: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const waiting = posts.filter((p) => shownStatus(p, decisions) === 'needs-ok');
  const today = new Date().toLocaleDateString('en-CA');
  const weekOut = new Date(Date.now() + 7 * 864e5).toLocaleDateString('en-CA');
  const soon = posts.filter((p) => p.date >= today && p.date <= weekOut).length;
  const running = CAMPAIGNS.filter((c) => c.status === 'running' || c.status === 'needs-ok').length;
  const openPost = open ? posts.find((p) => p.id === open.id) : undefined;

  async function decide(id: string, decision: Decision['decision'], note: string) {
    await data.setSetting(DECISIONS_KEY, { ...decisions, [id]: { decision, note: note.trim(), at: new Date().toISOString() } });
    reload();
  }
  async function move(id: string, date: string, time?: string) {
    const orig = POSTS.find((p) => p.id === id);
    const next = { ...moves };
    if (orig && orig.date === date && (!time || orig.time === time)) delete next[id]; else next[id] = { date, ...(time ? { time } : {}) };
    await data.setSetting(MOVES_KEY, next);
    reloadMoves();
  }
  async function saveEdit(id: string, fields: Edits[string], date: string, time: string) {
    await data.setSetting(EDITS_KEY, { ...edits, [id]: { ...fields, at: new Date().toISOString() } });
    reloadEdits();
    await move(id, date, time);
  }
  async function copy() {
    const moved = Object.entries(moves).map(([id, m]) => `- ${id}: moved to ${m.date}${m.time ? ` ${m.time}` : ''}`);
    const edited = Object.entries(edits).map(([id, e]) => `- ${id}: ${Object.keys(e).filter((k) => k !== 'at').join(', ')}`);
    const rhythm = Object.entries(savedRhythm ?? {}).map(([pf, r]) => `- ${pf}: ${JSON.stringify(r)}`);
    const text = teamExport(decisions, ideas)
      + (moved.length ? `\n\nMOVED ON THE CALENDAR\n${moved.join('\n')}` : '')
      + (edited.length ? `\n\nEDITED BY THE OWNER (use her words as written)\n${edited.join('\n')}` : '')
      + (rhythm.length ? `\n\nPOSTING RHYTHM CHANGES\n${rhythm.join('\n')}` : '');
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }

  const views: { id: View; label: string }[] = [
    { id: 'ok', label: t('mkt.tab.ok') },
    { id: 'calendar', label: t('mkt.tab.calendar') },
    { id: 'rhythm', label: t('mkt.tab.rhythm') },
    { id: 'email', label: t('mkt.tab.email') },
    { id: 'reports', label: t('mkt.tab.reports') },
    { id: 'campaigns', label: t('mkt.tab.campaigns') },
    { id: 'publishing', label: t('mkt.tab.publishing') },
    { id: 'team', label: t('mkt.tab.team') },
  ];
  const tiles: { view: View; label: StringKey; value: number }[] = [
    { view: 'ok', label: 'mkt.tile.ok', value: waiting.length },
    { view: 'calendar', label: 'mkt.tile.soon', value: soon },
    { view: 'campaigns', label: 'mkt.tile.campaigns', value: running },
  ];

  return (
    <div className="grid gap-8">
      <header className="grid gap-5">
        <div className="flex flex-wrap items-end gap-4 justify-between">
          <div className="grid gap-1">
            <h3 className="m-0 text-2xl font-bold tracking-tight">{t('mkt.agency.title')}</h3>
            <p className="m-0 text-muted font-medium max-w-[52ch]">{t('mkt.agency.sub')}</p>
          </div>
          <Button onClick={() => void copy()}><Copy size={16} aria-hidden="true" /> {copied ? t('mkt.copied') : t('mkt.copy')}</Button>
        </div>
        <ul className="grid sm:grid-cols-3 gap-4 list-none p-0 m-0">
          {tiles.map((x) => (
            <li key={x.view}>
              <button type="button" onClick={() => setView(x.view)} className="w-full text-left rounded-[14px] border border-[var(--dash-line)] bg-white px-6 py-5 grid gap-1 hover:border-[var(--dash-purple)] motion-safe:transition-colors">
                <span className="text-sm font-semibold text-muted">{t(x.label)}</span>
                <span className="text-4xl font-bold tabular-nums">{x.value}</span>
              </button>
            </li>
          ))}
        </ul>
        <Tabs value={view} options={views} onChange={setView} label={t('owner.marketing')} className="justify-self-start" />
      </header>

      {view === 'ok' && <ForYourOk posts={waiting} onDecide={decide} onEdit={(id) => setOpen({ id, edit: true })} />}
      {view === 'calendar' && <VisualPlanner posts={posts} decisions={decisions} connected={connected} onMove={(id, d) => void move(id, d)} onOpen={(p) => setOpen({ id: p.id, edit: false })} onEdit={(p) => setOpen({ id: p.id, edit: true })} />}
      {view === 'rhythm' && <RhythmView edits={savedRhythm ?? {}} onSave={async (next) => { await data.setSetting(RHYTHM_KEY, next); reloadRhythm(); }} />}
      {view === 'email' && <EmailDesigner />}
      {view === 'reports' && <Reports posts={posts} />}
      {view === 'publishing' && <Publishing posts={posts} decisions={decisions} connected={connected} onOpen={(p) => setOpen({ id: p.id, edit: false })} />}
      {view === 'campaigns' && <Campaigns posts={posts} decisions={decisions} />}
      {view === 'team' && (
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <section className="grid gap-3" aria-labelledby="mkt-ideas"><h3 id="mkt-ideas" className="m-0 font-bold text-lg">{t('mkt.tab.ideas')}</h3><Ideas ideas={ideas} onSave={async (next) => { await data.setSetting(IDEAS_KEY, next); reloadIdeas(); }} /></section>
          <section className="grid gap-3" aria-labelledby="mkt-act"><h3 id="mkt-act" className="m-0 font-bold text-lg">{t('mkt.tab.activity')}</h3><ActivityLog decisions={decisions} /></section>
        </div>
      )}
      {open && openPost && (
        <Dialog title={open.edit ? t('mkt.edit.title', { id: openPost.id }) : `${openPost.id} · ${platform(openPost.platform).label}`} onClose={() => setOpen(null)} closeLabel={t('mkt.close')} size="xl">
          {open.edit
            ? <PostEditor post={openPost} onCancel={() => setOpen({ id: openPost.id, edit: false })} onSave={async (f, d, tm) => { await saveEdit(openPost.id, f, d, tm); setOpen(null); }} />
            : (
              <div className="grid md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] gap-6 items-start">
                <PlatformFrame post={openPost} />
                <PostDetail post={openPost} decision={decisions[openPost.id]} edited={!!edits[openPost.id]} onEdit={() => setOpen({ id: openPost.id, edit: true })}
                  onDecide={async (...a) => { await decide(...a); setOpen(null); }} state={publishState(openPost, decisions, connected)} />
              </div>
            )}
        </Dialog>
      )}
    </div>
  );
}

// One request at a time, like an agency sending one post for sign-off.
function ForYourOk({ posts, onDecide, onEdit }: { posts: Post[]; onDecide: (id: string, d: Decision['decision'], note: string) => Promise<void>; onEdit: (id: string) => void }) {
  const [at, setAt] = useState(0);
  if (posts.length === 0) return <p className="text-lg font-semibold text-muted py-10 text-center">{t('mkt.okNone')}</p>;
  const i = Math.min(at, posts.length - 1);
  const post = posts[i];
  return (
    <section className="grid gap-6" aria-label={t('mkt.tab.ok')}>
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={() => setAt(Math.max(0, i - 1))} disabled={i === 0} aria-label={t('mkt.ok.prev')}><CaretLeft size={16} aria-hidden="true" /></Button>
        <p className="m-0 font-bold tabular-nums">{t('mkt.ok.count', { n: i + 1, total: posts.length })}</p>
        <Button size="sm" onClick={() => setAt(Math.min(posts.length - 1, i + 1))} disabled={i === posts.length - 1} aria-label={t('mkt.ok.next')}><CaretRight size={16} aria-hidden="true" /></Button>
      </div>
      <div className="grid md:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] gap-8 items-start">
        <PlatformFrame key={post.id} post={post} />
        <PostDetail key={`d-${post.id}`} post={post} compact onEdit={() => onEdit(post.id)} onDecide={async (...a) => { await onDecide(...a); }} />
      </div>
    </section>
  );
}

function StatusTag({ post, decisions }: { post: Post; decisions: Record<string, Decision> }) {
  const s = shownStatus(post, decisions);
  return <span className="dash-tag">{t(`mkt.status.${s}` as StringKey)}</span>;
}

function PostDetail({ post, decision, onDecide, onEdit, state, edited, compact = false }: { post: Post; decision?: Decision; onDecide: (id: string, d: Decision['decision'], note: string) => Promise<void>; onEdit: () => void; state?: ReturnType<typeof publishState>; edited?: boolean; compact?: boolean }) {
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState('');
  const campaign = CAMPAIGNS.find((c) => c.id === post.campaign);
  function send(d: Decision['decision']) {
    if (d !== 'approved' && !note.trim()) { setProblem(t('mkt.noteNeeded')); return; }
    setProblem(''); void onDecide(post.id, d, note); setNote('');
  }
  const row = (label: StringKey, value?: string) => value ? <div className="grid gap-0.5"><dt className="text-xs font-bold uppercase tracking-wide text-muted">{t(label)}</dt><dd className="m-0 text-sm font-medium whitespace-pre-wrap">{value}</dd></div> : null;
  return (
    <article className="grid gap-5 content-start">
      <div className="grid gap-2">
        <p className="m-0 flex flex-wrap items-center gap-2 text-sm font-semibold text-muted">
          <span>{longDay(post)} · {post.time}</span>
          {campaign && <span>· {campaign.name}</span>}
          <span className="ml-auto flex items-center gap-2">{edited && <span className="dash-tag">{t('mkt.edit.edited')}</span>}{state && <StateTag state={state} />}<StatusTag post={post} decisions={decision ? { [post.id]: decision } : {}} /></span>
        </p>
        <p className="m-0 font-bold text-xl leading-snug">{post.hook}</p>
      </div>
      <dl className="grid gap-3 m-0">
        {row('mkt.f.caption', compact ? post.caption : undefined)}
        {row('mkt.f.principle', post.principle)}
        {!compact && row('mkt.f.onScreen', post.onScreen?.join('\n'))}
        {!compact && row('mkt.f.canva', post.canva)}
        {/* The whole sound line, its music license note too, before her OK (reviewer, 2026-12-06). */}
        {row('mkt.f.sound', post.sound)}
        {!compact && row('mkt.f.alt', post.alt)}
        {!compact && row('mkt.f.who', `${t(`mkt.buyer.${post.buyer}` as StringKey)} · ${t(`mkt.funnel.${post.funnel}` as StringKey)} · ${t(`mkt.pillar.${post.pillar}` as StringKey)}`)}
        {!compact && row('mkt.f.lesson', post.lesson)}
        {!compact && row('mkt.f.link', post.link)}
      </dl>
      {!compact && (
        <details>
          <summary className="font-bold text-sm cursor-pointer">{t('mkt.history', { count: post.history.length })}</summary>
          <ul className="grid gap-1 list-none p-0 m-0 pt-2 text-sm">
            {post.history.map((h, i) => <li key={i} className="font-medium"><span className="text-muted">{h.at.slice(0, 10)} · {h.by}: </span>{h.note}</li>)}
          </ul>
        </details>
      )}
      {decision && <p className="m-0 text-sm font-bold rounded-input bg-surface-2 p-2">{t('mkt.yourCall', { decision: t(`mkt.status.${decision.decision}` as StringKey), date: decision.at.slice(0, 10) })}{decision.note ? ` "${decision.note}"` : ''}</p>}
      <div className="grid gap-3">
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={1000} aria-label={t('mkt.noteLabel')} placeholder={t('mkt.notePlaceholder')} className={fieldClasses('md')} />
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => send('approved')}><Check size={16} aria-hidden="true" /> {t('mkt.approve')}</Button>
          <Button onClick={() => send('changes')}><PencilSimple size={16} aria-hidden="true" /> {t('mkt.changes')}</Button>
          <Button variant="danger" onClick={() => send('no')}><X size={16} aria-hidden="true" /> {t('mkt.no')}</Button>
          <Button variant="ghost" className="ml-auto" onClick={onEdit}><PencilSimple size={16} aria-hidden="true" /> {t('mkt.edit.open')}</Button>
        </div>
        {problem && <p className="m-0 text-sm font-bold" role="status">{problem}</p>}
      </div>
    </article>
  );
}

// The post in its own view: edit everything, see it in its frame as you type,
// then save it back to the calendar (queue 324).
const FORMATS: Format[] = ['reel', 'carousel', 'image', 'story', 'pin', 'video-pin', 'tiktok', 'search-ad', 'social-ad'];
function PostEditor({ post, onSave, onCancel }: { post: Post; onSave: (f: Edits[string], date: string, time: string) => Promise<void>; onCancel: () => void }) {
  const [f, setF] = useState({ format: post.format, hook: post.hook, caption: post.caption, onScreen: (post.onScreen ?? []).join('\n'), tags: (post.tags ?? []).join(' '), alt: post.alt ?? '', canva: post.canva ?? '', sound: post.sound ?? '', date: post.date, time: post.time });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const fields: Edits[string] = {
    format: f.format, hook: f.hook.trim(), caption: f.caption, alt: f.alt.trim() || undefined, canva: f.canva.trim() || undefined, sound: f.sound.trim() || undefined,
    onScreen: f.onScreen.split('\n').map((s) => s.trim()).filter(Boolean), tags: f.tags.split(/\s+/).filter(Boolean),
  };
  const preview: Post = { ...post, ...fields, date: f.date, time: f.time };
  const field = (k: keyof typeof f, label: StringKey, rows = 0) => (
    <label className="grid gap-1 text-sm font-bold">{t(label)}
      {rows ? <textarea value={f[k]} onChange={set(k)} rows={rows} className={fieldClasses('md')} /> : <input value={f[k]} onChange={set(k)} className={fieldClasses('md')} />}
    </label>
  );
  return (
    <div className="grid md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] gap-6 items-start">
      <div className="md:sticky md:top-0"><PlatformFrame post={preview} /></div>
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (!f.hook.trim() || busy) return; setBusy(true); void onSave(fields, f.date, f.time).finally(() => setBusy(false)); }}>
        <div className="grid sm:grid-cols-3 gap-3">
          <label className="grid gap-1 text-sm font-bold">{t('mkt.edit.date')}<input type="date" required value={f.date} onChange={set('date')} className={fieldClasses('md')} /></label>
          <label className="grid gap-1 text-sm font-bold">{t('mkt.edit.time')}<input type="time" required value={f.time} onChange={set('time')} className={fieldClasses('md')} /></label>
          <label className="grid gap-1 text-sm font-bold">{t('mkt.edit.format')}<select value={f.format} onChange={set('format')} className={fieldClasses('md')}>{FORMATS.map((x) => <option key={x} value={x}>{t(`mkt.format.${x}` as StringKey)}</option>)}</select></label>
        </div>
        {field('hook', 'mkt.edit.hook')}
        {field('caption', 'mkt.f.caption', 5)}
        {field('onScreen', 'mkt.edit.onScreen', 4)}
        {field('tags', 'mkt.edit.tags')}
        {field('alt', 'mkt.f.alt', 2)}
        {field('canva', 'mkt.f.canva', 2)}
        {field('sound', 'mkt.f.sound')}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" disabled={busy || !f.hook.trim()}><Check size={16} aria-hidden="true" /> {t('mkt.edit.save')}</Button>
          <Button onClick={onCancel}>{t('mkt.edit.cancel')}</Button>
        </div>
        <p className="m-0 text-xs font-semibold text-muted">{t('mkt.edit.note')}</p>
      </form>
    </div>
  );
}

// Default posting rhythm for the launch week (queue 326); hers to change.
function RhythmView({ edits, onSave }: { edits: RhythmEdits; onSave: (next: RhythmEdits) => Promise<void> }) {
  const rows = rhythmWith(edits);
  const change = (pf: Rhythm['platform'], patch: NonNullable<RhythmEdits[Rhythm['platform']]>) => void onSave({ ...edits, [pf]: { ...edits[pf], ...patch } });
  const days = (r: Rhythm) => r.days.join(', ');
  return (
    <div className="grid gap-8">
      <div className="grid gap-1">
        <p className="m-0 font-semibold max-w-[70ch]">{t('mkt.rhythm.intro')}</p>
        <p className="m-0 text-sm font-semibold text-muted max-w-[70ch]">{t('mkt.rhythm.confirm')}</p>
      </div>
      <ul className="grid lg:grid-cols-2 gap-4 list-none p-0 m-0">
        {rows.map((r) => {
          const def = DEFAULT_RHYTHM.find((d) => d.platform === r.platform)!;
          return (
            <li key={r.platform} className="rounded-[14px] border border-[var(--dash-line)] bg-white p-5 grid gap-3 content-start" style={{ borderTop: `4px solid ${platform(r.platform).color}` }}>
              <div className="flex flex-wrap items-center gap-3">
                <h4 className="m-0 font-bold text-lg">{platform(r.platform).label}</h4>
                <label className="ml-auto flex items-center gap-2 text-sm font-bold">{r.platform === 'email' ? t('mkt.rhythm.emails') : t('mkt.rhythm.perWeek')}
                  <input type="number" min={r.minPerDay ? r.minPerDay * 7 : 0} max={70} value={r.perWeek} onChange={(e) => change(r.platform, { perWeek: Number(e.target.value) })} className={fieldClasses('sm', 'w-20')} />
                </label>
              </div>
              {r.minPerDay && <p className="m-0 text-sm font-bold">{t('mkt.rhythm.min', { n: r.minPerDay })}</p>}
              <p className="m-0 text-sm font-medium">{r.formats}</p>
              <label className="grid gap-1 text-sm font-bold">{t('mkt.rhythm.times')}
                <input defaultValue={r.times.join(', ')} key={r.times.join()} onBlur={(e) => { const times = e.target.value.split(/[,\s]+/).filter((x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x)); if (times.length) change(r.platform, { times }); }} className={fieldClasses('sm')} />
              </label>
              <p className="m-0 text-sm font-semibold"><span className="text-muted">{t('mkt.rhythm.days')} </span>{days(r)}</p>
              <p className="m-0 text-xs font-medium text-muted">{def.why}</p>
              {edits[r.platform] && <Button size="sm" variant="ghost" className="justify-self-start" onClick={() => { const next = { ...edits }; delete next[r.platform]; void onSave(next); }}><ArrowCounterClockwise size={14} aria-hidden="true" /> {t('mkt.rhythm.reset')}</Button>}
            </li>
          );
        })}
      </ul>
      <section className="grid gap-3" aria-labelledby="mkt-week">
        <h4 id="mkt-week" className="m-0 font-bold text-lg">{t('mkt.rhythm.week')}</h4>
        {/* A table when it fits; narrower, one card a day (reviewer, 2026-12-06:
            no sideways scroll, no cut Email column). */}
        <div className="@container">
          <table className="hidden @[48rem]:table w-full text-sm border-separate border-spacing-0">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-muted"><th className="py-2 pr-3">{t('mkt.rhythm.day')}</th>{DEFAULT_RHYTHM.map((r) => <th key={r.platform} className="py-2 pr-3">{platform(r.platform).label}</th>)}</tr></thead>
            <tbody>
              {LAUNCH_WEEK.map((d) => (
                <tr key={d.day} className="align-top">
                  <th scope="row" className="py-3 pr-3 border-t border-[var(--dash-line)] text-left"><span className="block font-bold">{t('mkt.rhythm.dayN', { n: d.day })}</span><span className="text-xs font-semibold text-muted">{d.theme}</span></th>
                  {DEFAULT_RHYTHM.map((r) => <td key={r.platform} className="py-3 pr-3 border-t border-[var(--dash-line)] font-medium">{d.plan[r.platform] ?? <span className="text-muted">·</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <ol className="@[48rem]:hidden grid @[30rem]:grid-cols-2 gap-2 list-none p-0 m-0">
            {LAUNCH_WEEK.map((d) => (
              <li key={d.day} className="rounded-input border border-border-soft bg-surface p-3 grid gap-1.5 content-start">
                <p className="m-0"><span className="block font-bold">{t('mkt.rhythm.dayN', { n: d.day })}</span><span className="text-xs font-semibold text-muted">{d.theme}</span></p>
                <dl className="m-0 grid gap-1 text-sm">
                  {DEFAULT_RHYTHM.filter((r) => d.plan[r.platform]).map((r) => (
                    <div key={r.platform}><dt className="inline font-bold">{platform(r.platform).label}: </dt><dd className="inline m-0 font-medium">{d.plan[r.platform]}</dd></div>
                  ))}
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

// The daily and weekly reports the team writes from the numbers (queue 327).
function Reports({ posts }: { posts: Post[] }) {
  const label = (p: Post['platform']) => platform(p).label;
  const day = dailyRange();
  const week = weeklyRange();
  const daily = buildReport(posts, day.from, day.to, label);
  const weekly = buildReport(posts, week.from, week.to, label);
  return (
    <div className="grid gap-8">
      <p className="m-0 font-semibold max-w-[70ch]">{t('mkt.rep.intro')}</p>
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <ReportCard title={t('mkt.rep.daily')} report={daily} />
        <ReportCard title={t('mkt.rep.weekly')} report={weekly} chart />
      </div>
      <details className="rounded-[14px] border border-[var(--dash-line)] bg-white p-5">
        <summary className="font-bold cursor-pointer">{t('mkt.rep.watch')}</summary>
        <p className="m-0 pt-3 text-sm font-medium max-w-[70ch]">{t('mkt.rep.watchList')}</p>
      </details>
    </div>
  );
}

function ReportCard({ title, report, chart = false }: { title: string; report: Report; chart?: boolean }) {
  const animate = useChartAnimate();
  const range = report.from === report.to ? report.from : `${report.from} to ${report.to}`;
  const stats: [StringKey, number][] = [['mkt.rep.reach', report.total.reach], ['mkt.rep.clicks', report.total.clicks], ['mkt.rep.signups', report.total.signups], ['mkt.rep.paid', report.total.paid]];
  return (
    <section className="rounded-[14px] border border-[var(--dash-line)] bg-white p-6 grid gap-5" aria-label={title}>
      <div className="flex flex-wrap items-baseline gap-2"><h4 className="m-0 font-bold text-lg">{title}</h4><span className="text-sm font-semibold text-muted ml-auto">{range}</span></div>
      {report.total.posts === 0 ? <p className="m-0 text-sm font-semibold text-muted">{t('mkt.rep.none')}</p> : (
        <>
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3 list-none p-0 m-0">{stats.map(([k, v]) => <li key={k} className="grid"><span className="text-xs font-bold uppercase tracking-wide text-muted">{t(k)}</span><span className="text-2xl font-bold tabular-nums">{v.toLocaleString()}</span></li>)}</ul>
          <ul className="dash-list">{report.findings.map((f, i) => <li key={i}><span className="dash-dot" aria-hidden="true" />{f}</li>)}</ul>
          {chart && report.byPlatform.length > 0 && (
            <ChartContainer label={t('mkt.rep.chartLabel')} height={200} config={{ signups: { label: t('mkt.rep.signups'), color: '#6a45f0' }, clicks: { label: t('mkt.rep.clicks'), color: '#f055a5' } }}>
              <BarChart data={report.byPlatform.map((s) => ({ name: platform(s.key as Post['platform']).label, signups: s.signups, clicks: s.clicks }))} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(29,26,51,0.08)" />
                <XAxis dataKey="name" {...AXIS} /><YAxis {...AXIS} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="clicks" fill="var(--color-clicks)" radius={[5, 5, 0, 0]} isAnimationActive={animate} />
                <Bar dataKey="signups" fill="var(--color-signups)" radius={[5, 5, 0, 0]} isAnimationActive={animate} />
              </BarChart>
            </ChartContainer>
          )}
        </>
      )}
    </section>
  );
}

function Campaigns({ posts, decisions }: { posts: Post[]; decisions: Record<string, Decision> }) {
  return (
    <ul className="grid gap-4 list-none p-0 m-0">
      {CAMPAIGNS.map((c) => {
        const mine = posts.filter((p) => p.campaign === c.id);
        return (
          <li key={c.id} className="rounded-[14px] border border-[var(--dash-line)] bg-white p-5 grid gap-2">
            <div className="flex flex-wrap items-center gap-2"><p className="m-0 font-bold text-lg">{c.name}</p><span className="dash-tag">{t(`mkt.cstatus.${c.status}` as StringKey)}</span><span className="text-sm font-semibold text-muted ml-auto">{c.start} → {c.end}</span></div>
            <p className="m-0 text-sm font-medium"><span className="font-bold">{t('mkt.c.goal')} </span>{c.goal}</p>
            <p className="m-0 text-sm font-medium"><span className="font-bold">{t('mkt.c.message')} </span>{c.message}</p>
            <p className="m-0 text-sm font-medium"><span className="font-bold">{t('mkt.c.offer')} </span>{c.offer}</p>
            <p className="m-0 text-sm font-medium"><span className="font-bold">{t('mkt.c.budget')} </span>{c.budget}</p>
            <p className="m-0 text-sm font-semibold text-muted">{t(`mkt.buyer.${c.buyer}` as StringKey)} · {c.channels.map((x) => platform(x).label).join(', ')} · {t('mkt.c.posts', { count: mine.length })}, {mine.filter((p) => shownStatus(p, decisions) === 'approved').length} {t('mkt.status.approved').toLowerCase()}</p>
          </li>
        );
      })}
    </ul>
  );
}

function ActivityLog({ decisions }: { decisions: Record<string, Decision> }) {
  const lines = [
    ...ACTIVITY.map((a) => ({ at: a.at, by: a.by, what: a.what })),
    ...POSTS.flatMap((p) => p.history.map((h) => ({ at: h.at, by: h.by, what: `${p.id}: ${h.note}` }))),
    ...Object.entries(decisions).map(([id, d]) => ({ at: d.at, by: 'Owner', what: `${id}: ${t(`mkt.status.${d.decision}` as StringKey)}${d.note ? ` "${d.note}"` : ''}` })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <ul className="dash-list max-h-[36rem] overflow-y-auto pr-2">
      {lines.map((l, i) => <li key={i}><span className="dash-dot" aria-hidden="true" /><span><span className="font-bold">{l.by}</span> <span className="text-muted">{l.at.slice(0, 10)}</span> · {l.what}</span></li>)}
    </ul>
  );
}

function Ideas({ ideas, onSave }: { ideas: OwnerIdea[]; onSave: (next: OwnerIdea[]) => Promise<void> }) {
  const [text, setText] = useState('');
  return (
    <div className="grid gap-3">
      <p className="m-0 text-sm font-semibold">{t('mkt.ideasIntro')}</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={2000} aria-label={t('mkt.ideaLabel')} className={fieldClasses('md')} />
      <Button className="justify-self-start" variant="primary" disabled={!text.trim()} onClick={() => { void onSave([...ideas, { id: newId('idea'), text: text.trim(), at: new Date().toISOString() }]); setText(''); }}>{t('mkt.addIdea')}</Button>
      {ideas.length === 0 ? <p className="dash-empty">{t('mkt.ideasNone')}</p> : (
        <ul className="grid gap-2 list-none p-0 m-0">
          {ideas.slice().reverse().map((i) => (
            <li key={i.id} className="rounded-input border-std border-border-soft p-2 flex gap-2 items-start">
              <p className="flex-1 m-0 text-sm font-semibold whitespace-pre-wrap"><span className="text-muted">{i.at.slice(0, 10)} · </span>{i.text}</p>
              <button type="button" aria-label={t('mkt.removeIdea')} onClick={() => void onSave(ideas.filter((x) => x.id !== i.id))} className="w-9 h-9 rounded-full border-std border-border flex items-center justify-center"><X size={14} aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
