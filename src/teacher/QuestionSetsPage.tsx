import { useMemo, useState, type DragEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Copy, Eye, Question, FileArrowUp, FolderSimple, FolderSimplePlus, Hash, Info, MagnifyingGlass, PencilSimple, Play, Plus, RocketLaunch, Trash, Warning, X } from '@phosphor-icons/react';
import { TIERS } from '../config';
import { data, newId } from '../data';
import { LOCAL_TEACHER_ID, useAsync, useMySets, useTier } from '../data/hooks';
import { LIBRARY } from '../data/library';
import type { QuestionSet } from '../data/types';
import { blankQuestion, isPlayable } from '../engine/questions';
import { t } from '../i18n';
import { Button, buttonClasses, fieldClasses, IconButton, PageHeader, Panel, Tabs } from '../ui/kit';
import { matchesFilter, missingDetails, SUBJECTS, type SetFilter, type Subject } from '../data/setDetails';
import { suggestTags, tagCounts } from '../data/tags';
import { cleanFolder, folderNames, FOLDERS_KEY, hasFolder, inFolder } from '../data/folders';
import SetCover from '../games/SetCover';
import TeacherNav from '../ui/TeacherNav';
import Dialog from '../ui/Dialog';
import HostDialog from './HostDialog';
import { LimitNote } from '../billing/Upgrade';
import { setPlayStats, type PlayStats } from './reports';

type Tab = 'mine' | 'library';

export function newSet(name: string, questions: QuestionSet['questions']): QuestionSet {
  const now = new Date().toISOString();
  return { id: newId('set'), name, questions, ownerId: LOCAL_TEACHER_ID, visibility: 'private', createdAt: now, updatedAt: now };
}

// How the class did, as a color (approved teacher portal): 80% and up is
// Kelly, 60% and up Lemon, below that Pink Punch. The number always shows too,
// so color is never the only cue (WCAG 1.4.1).
export const skillColor = (pct: number) => (pct >= 80 ? 'var(--kelly)' : pct >= 60 ? 'var(--lemon)' : 'var(--pink-punch)');

// A short hint on a small (i): hover text with a mouse, read aloud for screen
// readers (design system: hints are hover text, never a line under a label).
export function Hint({ text }: { text: string }) {
  return <span className="inline-flex text-muted cursor-help align-middle"><span data-tip={text} aria-hidden="true" className="inline-flex"><Info weight="bold" size={15} /></span><span className="sr-only">{text}</span></span>;
}

// Question sets (approved teacher portal 6a, "Question sets (with folders)",
// 2026-11-25): folders and a faceted filter on the left (subject, grade,
// standard beat one long list), and one row per set with its standards, a
// need-work badge, how the class did on the first try (information scent,
// NN/g) and Use, which starts Create an Activity with the set filled in.
export default function QuestionSetsPage() {
  // A tag tapped on a set's preview opens Public sets with that tag picked (owner, 2026-11-30).
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>(params.get('tab') === 'library' ? 'library' : 'mine');
  const startTag = params.get('tag') ?? undefined;
  const { value: sets = [], reload } = useMySets();
  const tier = useTier();
  const limit = TIERS[tier].savedQuestionSets;
  const atLimit = sets.length >= limit;
  const navigate = useNavigate();
  const [hosting, setHosting] = useState<QuestionSet | null>(null);

  async function create() {
    const set = newSet('', [blankQuestion(newId('q'))]);
    await data.saveQuestionSet(set);
    navigate(`/teacher/sets/${set.id}`);
  }

  return (
    <main className="max-w-[96rem] mx-auto px-4 sm:px-6 pt-6 pb-24">
      <TeacherNav />
      <PageHeader
        title={t('sets.title')}
        actions={tab === 'mine' && (
          <>
            <Button onClick={() => navigate('/teacher/activity')}><RocketLaunch weight="bold" size={18} />{t('activity.title')}</Button>
            <Button onClick={() => navigate('/teacher/sets/import')} disabled={atLimit}><FileArrowUp weight="bold" size={18} />{t('sets.import')}</Button>
            <Button variant="main" onClick={create} disabled={atLimit}><Plus weight="bold" size={18} />{t('sets.new')}</Button>
          </>
        )}
      />
      <Tabs label={t('sets.tabs')} value={tab} onChange={setTab} className="mb-4"
        options={[{ id: 'mine', label: sets.length ? `${t('sets.mine')} (${sets.length})` : t('sets.mine') }, { id: 'library', label: t('sets.library') }]} />

      {tab === 'mine'
        ? <MySets sets={sets} reload={reload} limit={limit} atLimit={atLimit} onHost={setHosting} />
        : <Library atLimit={atLimit} startTag={startTag} onCopied={(id) => navigate(`/teacher/sets/${id}`)} onHost={setHosting} />}
      {hosting && <HostDialog set={hosting} onClose={() => setHosting(null)} />}
    </main>
  );
}

type FolderDialog = { kind: 'new'; moving?: QuestionSet } | { kind: 'rename'; name: string } | { kind: 'move'; set: QuestionSet } | null;

function MySets({ sets, reload, limit, atLimit, onHost }: { sets: QuestionSet[]; reload: () => void; limit: number; atLimit: boolean; onHost: (s: QuestionSet) => void }) {
  const navigate = useNavigate();
  const { value: log } = useAsync(() => data.listQuestionLog());
  const stats = useMemo(() => setPlayStats(log ?? []), [log]);
  const { value: saved = [], reload: reloadSaved } = useAsync(async () => (await data.getSetting<string[]>(FOLDERS_KEY)) ?? []);
  const folders = folderNames(sets, saved);
  const [folder, setFolder] = useState<string | null>(null);
  const open = folder && folders.some((f) => f === folder) ? folder : null;
  const [filter, setFilter] = useState<SetFilter>({});
  const [dialog, setDialog] = useState<FolderDialog>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [dropOn, setDropOn] = useState<string | null>(null);

  const inView = open ? sets.filter((s) => inFolder(s, open)) : sets;
  const shown = inView.filter((s) => matchesFilter(s, filter));

  async function saveFolders(list: string[]) { await data.setSetting(FOLDERS_KEY, folderNames([], list)); reloadSaved(); }
  async function move(set: QuestionSet, to: string | undefined) {
    await data.saveQuestionSet({ ...set, folder: to ? cleanFolder(to) : undefined });
    reload();
  }
  async function makeFolder(name: string, moving?: QuestionSet) {
    const n = cleanFolder(name);
    await saveFolders([...saved, n]);
    if (moving) await move(moving, n); else setFolder(n);
  }
  async function renameFolder(from: string, to: string) {
    const n = cleanFolder(to);
    for (const s of sets.filter((x) => inFolder(x, from))) await data.saveQuestionSet({ ...s, folder: n });
    await saveFolders([...saved.filter((f) => !inFolder({ folder: f }, from)), n]);
    reload();
    setFolder(n);
  }
  async function removeFolder(name: string) {
    for (const s of sets.filter((x) => inFolder(x, name))) await data.saveQuestionSet({ ...s, folder: undefined });
    await saveFolders(saved.filter((f) => !inFolder({ folder: f }, name)));
    reload();
    setFolder(null);
  }
  // Drag a set onto a folder (mouse); Move does the same on every device.
  const dropProps = (name: string) => ({
    onDragOver: (e: DragEvent) => { if (e.dataTransfer.types.includes('text/gamify-set')) { e.preventDefault(); setDropOn(name); } },
    onDragLeave: () => setDropOn(null),
    onDrop: (e: DragEvent) => { e.preventDefault(); setDropOn(null); const s = sets.find((x) => x.id === e.dataTransfer.getData('text/gamify-set')); if (s) void move(s, name); },
  });

  const folderBtn = (on: boolean, drop: boolean) => `w-full min-h-10 px-3 rounded-input flex items-center gap-2 text-sm font-bold text-left border-std ${
    on ? 'bg-lavender border-border' : drop ? 'bg-butter border-border' : 'bg-surface-2 border-transparent hover:border-border-soft'}`;

  return (
    <div className="grid gap-4 min-[900px]:grid-cols-[16rem_minmax(0,1fr)] items-start">
      <div className="grid gap-4 min-[640px]:max-[899px]:grid-cols-2 items-start min-[900px]:sticky min-[900px]:top-4">
        <Panel className="grid gap-2">
          <div className="flex items-center gap-2">
            <h2 className="font-heading font-bold text-base flex-1">{t('sets.folders')}</h2>
            <Button size="sm" aria-label={t('sets.newFolder')} onClick={() => setDialog({ kind: 'new' })}><Plus weight="bold" size={14} />{t('sets.newShort')}</Button>
          </div>
          <ul className="list-none m-0 p-0 grid gap-1" aria-label={t('sets.folders')}>
            <li><button type="button" aria-pressed={!open} onClick={() => setFolder(null)} className={folderBtn(!open, false)}>
              <FolderSimple weight={!open ? 'fill' : 'bold'} size={18} aria-hidden="true" /><span className="flex-1 min-w-0">{t('sets.allSets')}</span><span className="text-muted text-xs">{sets.length}</span>
            </button></li>
            {folders.map((f) => {
              const n = sets.filter((s) => inFolder(s, f)).length;
              return (
                <li key={f} {...dropProps(f)}><button type="button" aria-pressed={open === f} onClick={() => setFolder(f)} className={folderBtn(open === f, dropOn === f)}>
                  <FolderSimple weight={open === f ? 'fill' : 'bold'} size={18} aria-hidden="true" /><span className="flex-1 min-w-0 break-words">{f}</span><span className="text-muted text-xs">{n}</span>
                </button></li>
              );
            })}
          </ul>
          {open && (
            <div className="flex flex-wrap gap-1">
              <Button size="sm" variant="ghost" aria-label={t('sets.renameFolder', { name: open })} onClick={() => setDialog({ kind: 'rename', name: open })}><PencilSimple weight="bold" size={14} />{t('sets.renameShort')}</Button>
              <Button size="sm" variant="ghost" aria-label={t('sets.removeFolder', { name: open })} data-tip={t('sets.removeFolderNote')} onClick={() => void removeFolder(open)}><Trash weight="bold" size={14} />{t('sets.removeFolderShort')}</Button>
            </div>
          )}
          {folders.length > 0 && <p className="text-xs font-semibold text-muted hidden [@media(pointer:fine)]:block">{t('sets.dropHint')}</p>}
        </Panel>

        <SetSearch value={filter} onChange={setFilter} sets={sets} />
      </div>

      <div className="grid gap-3 min-w-0">
        {atLimit && <LimitNote>{t('sets.limitReached', { limit })}</LimitNote>}
        {sets.length === 0 && <Panel><p className="font-bold text-text">{t('sets.emptyMine')}</p></Panel>}
        {sets.length > 0 && shown.length === 0 && <Panel><p className="font-bold text-text">{open && !inView.length ? t('sets.emptyFolder') : t('sets.noneMatch')}</p></Panel>}
        {shown.length > 0 && (
          // Picture cards in a masonry wall (owner, 2026-11-27: "improve the layout
          // of the question set section to be more like this", her two card-wall
          // screenshots): cover on top, title, the details, then the buttons.
          <section className="@container">
            <ul className="list-none m-0 p-0 columns-1 @[30rem]:columns-2 @[46rem]:columns-3 @[62rem]:columns-4 @[78rem]:columns-5 gap-3">
              {shown.map((s) => (
                <SetRow key={s.id} set={s} stats={stats.get(s.id)} confirming={confirming === s.id}
                  onEdit={() => navigate(`/teacher/sets/${s.id}`)}
                  onMove={() => setDialog({ kind: 'move', set: s })}
                  onUse={() => navigate(`/teacher/activity?set=${encodeURIComponent(s.id)}`)}
                  onHost={() => onHost(s)}
                  onDelete={() => setConfirming(s.id)}
                  onConfirm={async () => { await data.deleteQuestionSet(s.id); setConfirming(null); reload(); }}
                  onCancel={() => setConfirming(null)} />
              ))}
            </ul>
          </section>
        )}
      </div>

      {dialog?.kind === 'move' && (
        <Dialog title={t('sets.moveTitle')} sub={dialog.set.name || t('sets.untitled')} size="sm" onClose={() => setDialog(null)} closeLabel={t('sets.cancel')}>
          <div className="grid gap-1.5">
            {[undefined, ...folders].map((f) => {
              const here = f ? inFolder(dialog.set, f) : !cleanFolder(dialog.set.folder ?? '');
              return (
                <button key={f ?? ''} type="button" aria-pressed={here} onClick={async () => { setDialog(null); await move(dialog.set, f); }} className={folderBtn(here, false)}>
                  <FolderSimple weight={here ? 'fill' : 'bold'} size={18} aria-hidden="true" /><span className="flex-1">{f ?? t('sets.noFolder')}</span>{here && <Check weight="bold" size={16} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <Button onClick={() => setDialog({ kind: 'new', moving: dialog.set })}><FolderSimplePlus weight="bold" size={18} />{t('sets.moveNew')}</Button>
        </Dialog>
      )}
      {(dialog?.kind === 'new' || dialog?.kind === 'rename') && (
        <FolderNameDialog
          title={dialog.kind === 'new' ? t('sets.newFolder') : t('sets.renameFolder', { name: dialog.name })}
          start={dialog.kind === 'rename' ? dialog.name : ''}
          taken={(n) => hasFolder(folders, n, dialog.kind === 'rename' ? dialog.name : undefined)}
          onClose={() => setDialog(null)}
          onSave={async (n) => { const d = dialog; setDialog(null); if (d.kind === 'new') await makeFolder(n, d.moving); else await renameFolder(d.name, n); }} />
      )}
    </div>
  );
}


function FolderNameDialog({ title, start, taken, onClose, onSave }: { title: string; start: string; taken: (n: string) => boolean; onClose: () => void; onSave: (n: string) => void }) {
  const [name, setName] = useState(start);
  const n = cleanFolder(name);
  const clash = !!n && taken(n);
  return (
    <Dialog title={title} size="sm" onClose={onClose} closeLabel={t('sets.cancel')}>
      <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); if (n && !clash) onSave(n); }}>
        <label className="grid gap-1 font-bold text-sm">{t('sets.folderName')}
          <input autoFocus value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className={fieldClasses('md')} aria-invalid={clash} />
        </label>
        {clash && <p className="text-sm font-bold text-error" role="status">{t('sets.folderExists')}</p>}
        <Button type="submit" variant="main" disabled={!n || clash || n === start}><FolderSimplePlus weight="bold" size={18} />{start ? t('sets.save') : t('sets.folderMake')}</Button>
      </form>
    </Dialog>
  );
}

// One set as a card, the same on My sets and Public sets (owner, 2026-11-30:
// "show each set made as its own card in the same format as it shows in
// public sets"): the cover, the title, the subject, the question count, then
// one row of buttons, Play or share first.
function SetCard({ set: s, to, label, badges, actions, draggable }: { set: QuestionSet; to: string; label: string; badges?: ReactNode; actions: ReactNode; draggable?: boolean }) {
  const pic = s.cover ?? s.questions.find((q) => q.imageUrl)?.imageUrl;
  return (
    <li draggable={draggable} onDragStart={draggable ? (e) => { e.dataTransfer.setData('text/gamify-set', s.id); e.dataTransfer.effectAllowed = 'move'; } : undefined}
      className="break-inside-avoid mb-3 bg-surface border-std border-border rounded-[1rem] overflow-hidden flex flex-col hover-lift" style={{ boxShadow: '0 3px 0 var(--ink)' }}>
      <Link to={to} aria-label={label} className="block border-b-2 border-border">
        {pic ? <img src={pic} alt="" className="block w-full h-auto max-h-52 object-cover" /> : <SetCover set={s} className={['aspect-[16/9]', 'aspect-[4/3]', 'aspect-[16/7]'][s.questions.length % 3]} />}
      </Link>
      <div className="px-3 pt-2.5 pb-2 grid gap-1 text-center">
        <h3 className="font-heading text-base font-bold leading-snug break-words m-0">{s.name || t('sets.untitled')}</h3>
        {s.subject && <p className="text-xs font-semibold text-muted m-0">{s.subject}</p>}
        {badges}
      </div>
      <div className="px-3 pb-2 flex items-center gap-2 text-xs font-bold text-muted">
        <span className="inline-flex items-center gap-1"><Question weight="bold" size={14} aria-hidden="true" />{s.questions.length}<span className="sr-only">{t('sets.questions', { count: s.questions.length })}</span></span>
      </div>
      <div className="px-2 pb-2 pt-1.5 flex items-center gap-1 border-t border-border/15">{actions}</div>
    </li>
  );
}

function SetRow({ set: s, stats, confirming, onEdit, onMove, onUse, onHost, onDelete, onConfirm, onCancel }: {
  set: QuestionSet; stats?: PlayStats; confirming: boolean;
  onEdit: () => void; onMove: () => void; onUse: () => void; onHost: () => void; onDelete: () => void; onConfirm: () => void; onCancel: () => void;
}) {
  const name = s.name || t('sets.untitled');
  const notReady = s.questions.filter((q) => !isPlayable(q)).length;
  const badges = (notReady > 0 || missingDetails(s).length > 0 || stats) ? (
    <p className="flex flex-wrap justify-center gap-1 m-0">
      {notReady > 0 && <span className="px-2 py-0.5 rounded-pill bg-secondary text-[0.7rem] font-bold inline-flex items-center gap-1"><Warning weight="bold" size={11} aria-hidden="true" />{t('sets.needsWork', { count: notReady })}</span>}
      {missingDetails(s).length > 0 && <span className="px-2 py-0.5 rounded-pill bg-butter text-[0.7rem] font-bold inline-flex items-center gap-1"><Warning weight="bold" size={11} aria-hidden="true" />{t('sets.needsDetails')}</span>}
      {stats && <span className="px-2 py-0.5 rounded-pill bg-surface-2 text-[0.7rem] font-bold" title={t('sets.firstTry')}>{t('sets.firstTryPct', { pct: stats.pct })}</span>}
    </p>
  ) : undefined;
  return (
    <SetCard set={s} to={`/teacher/sets/${s.id}`} label={t('sets.editN', { name })} badges={badges} draggable actions={confirming ? (
      <span className="w-full flex flex-wrap items-center gap-2 px-1">
        <span className="font-bold text-xs w-full">{t('sets.deleteConfirm', { name })}</span>
        <Button variant="danger" size="sm" onClick={onConfirm}>{t('sets.deleteYes')}</Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>{t('sets.cancel')}</Button>
      </span>
    ) : (
      <>
        <Button size="sm" variant="primary" className="flex-1 justify-center" onClick={onHost} aria-label={t('sets.playN', { name })}><Play weight="fill" size={14} />{t('sets.play')}</Button>
        <IconButton label={t('sets.useN', { name })} onClick={onUse}><RocketLaunch weight="bold" size={15} /></IconButton>
        <IconButton label={t('sets.editN', { name })} onClick={onEdit}><PencilSimple weight="bold" size={15} /></IconButton>
        <IconButton label={t('sets.moveN', { name })} onClick={onMove}><FolderSimple weight="bold" size={15} /></IconButton>
        <IconButton variant="ghost" label={`${t('sets.delete')}: ${name}`} onClick={onDelete}><Trash weight="bold" size={15} /></IconButton>
      </>
    )} />
  );
}

// The left search panel, the same on My sets and Public sets (owner,
// 2026-11-30: "visually the same ... filters should have a search to search
// for tags. searched and applied tags should show in small text pill form
// with small x to close on far right of pill ... no purple header, no
// unnessasary text"): search, subject, and a tag search; picked tags are
// small pills with an x at the right.
function SetSearch({ value, onChange, sets }: { value: SetFilter; onChange: (f: SetFilter) => void; sets: Pick<QuestionSet, 'tags'>[] }) {
  const [tag, setTag] = useState('');
  const chosen = value.tags ?? [];
  const offers = suggestTags(tagCounts(sets), tag, chosen, tag.trim() ? 8 : 6);
  const pick = (x: string) => { onChange({ ...value, tags: [...chosen, x] }); setTag(''); };
  const filtering = !!(value.search?.trim() || value.subject || chosen.length);
  return (
    <Panel className="grid gap-3 !p-4">
      <div className="flex items-center gap-2 min-h-9">
        <h2 className="font-heading font-bold text-base flex-1 m-0">{t('sets.filter')}</h2>
        {filtering && <Button size="sm" variant="ghost" onClick={() => { onChange({}); setTag(''); }}>{t('sets.clearFilters')}</Button>}
      </div>
      <label className="relative block">
        <MagnifyingGlass weight="bold" size={16} className="absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input type="search" value={value.search ?? ''} onChange={(e) => onChange({ ...value, search: e.target.value })} placeholder={t('sets.searchTitles')} aria-label={t('sets.searchTitles')} className={fieldClasses('sm', 'w-full pl-9')} />
      </label>
      <select value={value.subject ?? ''} onChange={(e) => onChange({ ...value, subject: (e.target.value || undefined) as Subject | undefined })} aria-label={t('filter.subject')} className={fieldClasses('sm', 'w-full')}>
        <option value="">{t('filter.allSubjects')}</option>
        {SUBJECTS.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
      <div className="grid gap-2">
        <label className="relative block">
          <Hash weight="bold" size={16} className="absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input type="search" value={tag} onChange={(e) => setTag(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && offers[0]) { e.preventDefault(); pick(offers[0]); } }}
            placeholder={t('sets.searchTags')} aria-label={t('sets.searchTags')} className={fieldClasses('sm', 'w-full pl-9')} />
        </label>
        {chosen.length > 0 && (
          <ul className="list-none m-0 p-0 grid gap-1.5" aria-label={t('sets.tagsPicked')}>
            {chosen.map((x) => (
              <li key={x} className="flex items-center justify-between gap-2 min-h-7 pl-2.5 pr-1 rounded-pill bg-butter border-thin border-border text-xs font-bold min-w-0">
                <span className="truncate">#{x}</span>
                <button type="button" onClick={() => onChange({ ...value, tags: chosen.filter((y) => y !== x) })} aria-label={t('filter.removeTag', { tag: x })} className="w-5 h-5 shrink-0 rounded-full grid place-items-center hover:bg-white/70"><X weight="bold" size={11} /></button>
              </li>
            ))}
          </ul>
        )}
        {offers.length > 0 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('details.tagIdeas')}>
            {offers.map((x) => <button key={x} type="button" onClick={() => pick(x)} aria-label={t('filter.useTag', { tag: x })} className="min-h-7 px-2.5 rounded-pill bg-surface-2 border-thin border-border-soft hover:border-border text-xs font-bold">#{x}</button>)}
          </div>
        )}
      </div>
    </Panel>
  );
}

// Ready-made sets: the same search panel and the same cards as My sets.
function Library({ atLimit, startTag, onCopied, onHost }: { atLimit: boolean; startTag?: string; onCopied: (id: string) => void; onHost: (s: QuestionSet) => void }) {
  const [filter, setFilter] = useState<SetFilter>(startTag ? { tags: [startTag] } : {});
  const shown = LIBRARY.filter((s) => matchesFilter(s, filter));
  return (
    <div className="grid gap-4 min-[900px]:grid-cols-[16rem_minmax(0,1fr)] items-start">
      <div className="grid gap-4 items-start min-[900px]:sticky min-[900px]:top-4"><SetSearch value={filter} onChange={setFilter} sets={LIBRARY} /></div>
      <div className="min-w-0 @container">
        {shown.length === 0 && <Panel><p className="font-bold">{t('filter.none')}</p></Panel>}
        <ul className="list-none m-0 p-0 columns-1 @[30rem]:columns-2 @[46rem]:columns-3 @[62rem]:columns-4 @[78rem]:columns-5 gap-3">
          {shown.map((s) => (
            <SetCard key={s.id} set={s} to={`/teacher/library/${s.id}`} label={`${t('sets.preview')}: ${s.name}`} actions={<>
              <Button size="sm" variant="primary" className="flex-1 justify-center" onClick={() => onHost(s)} aria-label={t('sets.playN', { name: s.name })}><Play weight="fill" size={14} />{t('sets.play')}</Button>
              <Link to={`/teacher/library/${s.id}`} aria-label={`${t('sets.preview')}: ${s.name}`} data-tip={t('sets.preview')} className={buttonClasses('secondary', 'w-11 h-11 !p-0 justify-center rounded-full')}><Eye weight="bold" size={15} /></Link>
              <IconButton label={`${t('sets.copy')}: ${s.name}`} disabled={atLimit} onClick={async () => {
                const copy = { ...newSet(s.name, s.questions.map((q) => ({ ...q, id: newId('q'), choices: [...q.choices] }))),
                  subject: s.subject, tags: s.tags, standards: s.standards, noStandard: s.noStandard, cover: s.cover };
                await data.saveQuestionSet(copy);
                onCopied(copy.id);
              }}><Copy weight="bold" size={15} /></IconButton>
            </>} />
          ))}
        </ul>
      </div>
    </div>
  );
}
