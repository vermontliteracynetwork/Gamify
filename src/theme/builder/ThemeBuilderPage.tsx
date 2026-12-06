import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { lazyPage } from '../../lib/lazyPage';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CaretLeft, CaretRight, CheckCircle, DownloadSimple, Eyedropper, FloppyDisk, Info, LockSimple, PaintBrush, Play, Printer, Trash, UploadSimple, WarningCircle } from '@phosphor-icons/react';
import { THEME_TRIAL_GAME, TIERS } from '../../config';
import { newId } from '../../data';
import { useTier } from '../../data/hooks';
import { GameCover } from '../../games/covers';
import { GAMES } from '../../games/registry';

import { t } from '../../i18n';
import { Button, buttonClasses, IconButton, PageHeader, Panel, Tabs, fieldClasses } from '../../ui/kit';
import TeacherNav from '../../ui/TeacherNav';
import { teacherUsername } from '../credit';
import { classicTheme } from '../classic';
import { COLOR_PIECE_IDS } from '../colorPieces';
import { deleteMadeTheme, saveMadeTheme, useMadeThemes } from '../made';
import { type GameTheme, type ItemSlotsSpec, type PieceSetting, type ThemeItem, type ThemePieceSpec } from '../types';
import { defaultItems, ownItemImage, savedItems, themeItems } from '../items';
import { missingArt } from '../complete';
import type { StringKey } from '../../i18n/en';
import { themeProblems } from '../validate';
import { missingSettings, needsSetting } from '../pieceSetting';
import { cutPhotoForPiece } from './scan';
import { loadDraft, loadOriginal, saveDraft, saveOriginal } from './draftStore';
import { isRound, isSolid, itemPages } from './template';
import { colorAt } from './pickColor';
import { ZonesOverlay } from './BoardZones';
import ThemePreview, { previewViews, type PreviewView } from './ThemePreview';
import TagPicker from './TagPicker';
import { ThemeGallery } from '../../public/ThemesPage';
import { SPECIAL_DAYS, entryLimitReached, isOpen, type EntryTier } from '../tags';
import Title from '../../ui/Title';
import { listThemeRequests, removeThemeRequest } from '../requests';
import { data as store } from '../../data';
import { useAsync } from '../../data/hooks';
import { LimitNote, UpgradeButton } from '../../billing/Upgrade';
import { autoReviewFull } from '../autoReview';
import { gameIdFromSlug, gameSlug, guidePath } from '../../games/slug';

const DrawStudio = lazyPage(() => import('./DrawStudio'));

// Everything the builder can design: each game, plus the sign-in pictures.
// Games only (owner, 2026-11-25: Sign-in pictures and Big screen removed everywhere).
export const BUILDER_TARGETS = [...GAMES];

// The Theme Builder (teacher page, and the owner's developer view): pick a
// game, then design its theme with a live preview, an upload card per piece
// (a check once filled), colors with hex codes, and the printable template
// students draw on, read back from phone photos. Rebuilt from the
// Dashboard's Plinko theme builder. `owner` designs become library themes.

export default function ThemeBuilderPage({ owner = false }: { owner?: boolean }) {
  const gameId = gameIdFromSlug(useParams().gameId);
  const game = BUILDER_TARGETS.find((g) => g.id === gameId);
  const base = owner ? '/owner/themes' : '/teacher/themes';
  return (
    // A game's builder fills the screen and never scrolls (teacher, 2026-10-31):
    // the preview and the tabs share the space left under the menu.
    // The editor's own bar is the only bar (approved /brand Theme Builder,
    // 2026-11-25), so the site bar steps aside (`solo-bar`).
    <main className={`mx-auto px-4 sm:px-6 ${game ? 'max-w-[min(112rem,100%)] solo-bar w-full pt-3 pb-4 h-dvh flex flex-col' : 'max-w-7xl pt-4 pb-6'}`}>
      {/* The owner sees exactly what teachers see (owner, 2026-11-27: "needs to be the exact same as what users are seeing"); only where her themes save differs (the Gamify library). */}
      {!game && <div className="shrink-0"><TeacherNav /></div>}
      {game ? <Builder key={game.id} gameId={game.id} owner={owner} base={base} /> : <GamePicker owner={owner} base={base} />}
    </main>
  );
}

function GamePicker({ owner, base }: { owner: boolean; base: string }) {
  const { themes } = useMadeThemes();
  const tier = useTier();
  // Public themes tab (owner, 2026-11-26: "give me the ability in the theme
  // tab to view public themes"): the same gallery as the public Themes page.
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'public' ? 'public' : params.get('view') === 'mine' ? 'mine' : 'make';
  // My themes (owner, 2026-11-28): every theme this teacher made, each opening on its own.
  const own = themes.filter((th) => (owner ? th.source === 'library' : th.source === 'custom'));
  return (
    <>
      <PageHeader title={t('builder.title')} />
      {<Tabs label={t('teacherNav.themes')} value={view} onChange={(v) => setParams(v === 'make' ? {} : { view: v }, { replace: true })}
        options={[{ id: 'make', label: t('builder.tab.make') }, { id: 'mine', label: t('builder.tab.mine') }, { id: 'public', label: t('builder.tab.public') }]} />}
      {view === 'public' ? <ThemeGallery signedIn /> : view === 'mine' ? (
        own.length === 0 ? <Panel><p className="font-bold m-0">{t('builder.mineNone')}</p></Panel> : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 list-none m-0 p-0">
            {own.map((th) => (
              <li key={th.id}>
                <Link to={`${base}/${th.gameId}?id=${th.id}`} className="group rounded-panel bg-surface border-bold border-border no-underline overflow-hidden flex flex-col h-full" style={{ boxShadow: 'var(--shadow-sticker)' }}>
                  {/* The standard cover retextured with the theme (owner, 2026-12-04: no cover image piece). */}
                  <GameCover gameId={th.gameId} theme={th} className="aspect-[16/10] border-b-[2.5px] border-border" />
                  <span className="p-4 grid gap-1">
                    <span className="font-display text-xl font-bold text-text">{th.name}</span>
                    <span className="text-sm font-bold text-muted">{BUILDER_TARGETS.find((g) => g.id === th.gameId)?.name}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : <>
      {!owner && TIERS[tier].themeBuilder === 'trial' && <LimitNote className="mb-4">{t('builder.trialNote')}</LimitNote>}
      <StudentRequests />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BUILDER_TARGETS.map((g) => {
          const mine = themes.filter((th) => th.gameId === g.id && (owner ? th.source === 'library' : th.source === 'custom'));
          const locked = !owner && TIERS[tier].themeBuilder === 'trial' && g.id !== THEME_TRIAL_GAME;
          return (
            <Link key={g.id} to={`${base}/${g.id}`} className="group rounded-panel bg-surface border-bold border-border no-underline overflow-hidden flex flex-col" style={{ boxShadow: 'var(--shadow-sticker)' }}>
              <GameCover gameId={g.id} className="aspect-[16/10] border-b-[2.5px] border-border" />
              <span className="p-4 grid gap-1">
                <span className="font-display text-xl font-bold text-text flex items-center gap-2">{locked && <LockSimple weight="fill" size={18} aria-label={t('builder.lockedGame')} />}{g.name}</span>
                <span className="text-sm font-bold text-muted">{t('builder.designs', { count: mine.length })} · {t('builder.pieces', { count: g.themePieces.length })}</span>
              </span>
            </Link>
          );
        })}
      </div>
      </>}
    </>
  );
}

// Designs students sent from their Arcade (student design mode). Approving
// saves it as a class theme credited to the class, within the plan's limits.
function StudentRequests() {
  const tier = useTier();
  const { themes, reload } = useMadeThemes();
  const { value: requests = [], reload: reloadRequests } = useAsync(() => listThemeRequests());
  const { value: classes = [] } = useAsync(() => store.listClassrooms());
  const [status, setStatus] = useState('');
  if (!requests.length && !status) return null;
  const plan = TIERS[tier].themeBuilder;
  const limit = (gameId: string) => {
    const made = themes.filter((th) => th.source === 'custom');
    if (plan === 'trial') return gameId !== THEME_TRIAL_GAME ? t('builder.limitTrialGame') : made.length >= 1 ? t('builder.limitTrial') : null;
    if (plan === 'one-per-game') return made.some((th) => th.gameId === gameId) ? t('builder.limitPlus') : null;
    if (plan === 'three-per-game') return made.filter((th) => th.gameId === gameId).length >= 3 ? t('builder.limitHomeschool') : null;
    return null;
  };
  return (
    <Panel className="mb-4 grid gap-3">
      <div>
        <h2 className="font-display text-2xl"><Title text={t('builder.requests')} /></h2>
        <p className="font-semibold text-sm text-muted">{t('builder.requestsHint')}</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {requests.map((r) => {
          const game = BUILDER_TARGETS.find((g) => g.id === r.theme.gameId);
          const room = classes.find((c) => c.id === r.classroomId)?.name ?? '';
          const blocked = limit(r.theme.gameId);
          return (
            <div key={r.id} className="rounded-input border-std border-border-soft p-2 grid gap-2">
              <ThemePreview theme={r.theme} gameName={r.theme.name} />
              <p className="font-bold text-sm">{t('builder.requestFor', { game: game?.name ?? '', class: room })}</p>
              {blocked && <div className="flex flex-wrap items-center gap-2"><p className="text-xs font-bold flex items-center gap-1"><LockSimple weight="fill" size={14} />{blocked}</p><UpgradeButton className="min-h-10 px-3 text-sm" /></div>}
              <div className="flex flex-wrap gap-2">
                <Button variant="main" disabled={!!blocked} onClick={async () => {
                  await saveMadeTheme({ ...r.theme, source: 'custom', designedBy: teacherUsername() || room || undefined });
                  await removeThemeRequest(r.id); reload(); reloadRequests();
                  setStatus(t('builder.approved', { name: r.theme.name }));
                }}><CheckCircle weight="bold" size={18} />{t('builder.approve')}</Button>
                <Button onClick={async () => { await removeThemeRequest(r.id); reloadRequests(); }}>{t('builder.decline')}</Button>
              </div>
            </div>
          );
        })}
      </div>
      <p role="status" className="font-bold empty:hidden">{status}</p>
    </Panel>
  );
}

function blankTheme(gameId: string, owner: boolean): GameTheme {
  return { ...classicTheme(gameId), id: newId('theme'), name: '', source: owner ? 'library' : 'custom', pieces: {} };
}
// Colors, the title font and sound effects always come from Classic and the
// Gamify look (owner, 2026-11-28: "remove color customization entirely ...
// colors, title font, sound effects should all be the default from my classic
// design"). Piece colors are dropped too; only pictures and power-ups change.
function classicLook(th: GameTheme): GameTheme {
  const c = classicTheme(th.gameId);
  // Except the color pieces (owner, 2026-12-05): their one color is the whole design.
  const pieces = Object.fromEntries(Object.entries(th.pieces).map(([k, v]) => { if (COLOR_PIECE_IDS.has(k)) return [k, v]; const { color: _c, ...rest } = v ?? {}; void _c; return [k, rest]; }));
  return { ...th, colors: c.colors, fonts: c.fonts, sounds: c.sounds, pieces };
}
// The power-ups are always the game's own (owner, 2026-11-28: "it should only
// ever be replacing/editing the default. no deleting default"; 2026-12-05:
// "they should only be able to rename and retexture"): one per default
// power-up, keeping the name and picture the teacher gave it. A name being
// typed may be blank for a moment; a blank name saves as the default's.
function draftItems(spec: ItemSlotsSpec | undefined, saved: ThemeItem[] = []): ThemeItem[] {
  const mine = savedItems(spec, saved);
  return themeItems(spec, saved).map((it, i) => ({ ...it, name: mine[i]?.name ?? it.name }));
}

function Builder({ gameId, owner, base }: { gameId: string; owner: boolean; base: string }) {
  const game = BUILDER_TARGETS.find((g) => g.id === gameId)!;
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const tier = useTier();
  const { themes, reload } = useMadeThemes();
  const mine = themes.filter((th) => th.gameId === gameId && th.source === (owner ? 'library' : 'custom'));
  const editId = params.get('id');
  const [draft, setDraftRaw] = useState<GameTheme>(() => blankTheme(gameId, owner));
  const setDraft = (th: GameTheme | ((d: GameTheme) => GameTheme)) => setDraftRaw((d) => classicLook(typeof th === 'function' ? th(d) : th));
  const [status, setStatus] = useState('');
  const [, setBusy] = useState(false);
  // Three tabs (owner, 2026-11-28): Download, Edit (every piece and every power-up on one page-turn list) and Share.
  const [tab, setTab] = useState<'download' | 'edit' | 'share'>('edit');
  const [dl, setDl] = useState('');

  // Work in progress is kept on this device as it changes, and comes back
  // when the builder opens again (teacher, 2026-11-01).
  const restored = useRef(false);
  // Anything added since the page opened wins over an older kept draft, so an
  // upload is never replaced by earlier drawing (teacher, 2026-11-02).
  const touched = useRef(false);
  useEffect(() => {
    let live = true;
    void loadDraft(gameId).then((kept) => {
      if (!live) return;
      if (kept && !touched.current && (!editId || kept.id === editId)) { setDraft(kept); setStatus(t('builder.draftBack')); }
      restored.current = true;
    });
    return () => { live = false; };
  }, [gameId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!restored.current) return;
    const id = window.setTimeout(() => void saveDraft(gameId, draft), 400);
    return () => window.clearTimeout(id);
  }, [draft, gameId]);
  // Opening a saved design loads it, but a reload of the list never wipes
  // changes made to the design already open.
  useEffect(() => {
    const found = themes.find((th) => th.id === editId);
    if (found) setDraft((d) => (d.id === found.id ? d : found));
  }, [editId, themes]);

  const plan = TIERS[tier].themeBuilder;
  const isNew = !mine.some((th) => th.id === draft.id);
  const madeCount = themes.filter((th) => th.source === 'custom').length;
  const blocked = owner ? null
    : plan === 'trial' && gameId !== THEME_TRIAL_GAME ? t('builder.limitTrialGame')
    : plan === 'trial' && isNew && madeCount >= 1 ? t('builder.limitTrial')
    : plan === 'one-per-game' && isNew && mine.length >= 1 ? t('builder.limitPlus')
    : plan === 'three-per-game' && isNew && mine.length >= 3 ? t('builder.limitHomeschool')
    : null;
  const problems = useMemo(() => [...themeProblems(draft),
    // A required setting (owner, 2026-12-05: Territory's entrance) must be drawn before the theme is saved or shared.
    ...missingSettings(game.themePieces, draft).map((p) => t('builder.setting.missing', { setting: p.setting!.label.toLowerCase(), piece: p.label.toLowerCase() }))], [draft, game.themePieces]);

  const [drawing, setDrawingPiece] = useState<ThemePieceSpec | null>(null);
  // The red paintbrush opens the studio on its Setting tool.
  const [onSetting, setOnSetting] = useState(false);
  // The piece's last upload, so the studio's Restore and Start over bring it
  // back, and a new upload always replaces it (teacher, 2026-11-02).
  const [original, setOriginal] = useState<string | undefined>();
  function setDrawing(p: ThemePieceSpec | null) {
    setOriginal(undefined);
    setOnSetting(!!p && needsSetting(p, draft));
    setDrawingPiece(p);
    if (p) void loadOriginal(draft.id, p.id).then((o) => setOriginal(o && artOf(p.id) ? o : undefined));
  }
  const views = previewViews(gameId, !!game.items);
  const previewBox = useRef<HTMLDivElement>(null);
  const [previewH, setPreviewH] = useState<number>();
  // Phones (reviewer, 2026-12-04: "~150px empty space under the cards"): the
  // piece panel gives the room its cards do not use back to the preview.
  const [spare, setSpare] = useState(0);
  const split = useRef<HTMLDivElement>(null);
  const [splitH, setSplitH] = useState(0);
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches);
  useEffect(() => { const m = window.matchMedia('(max-width: 639px)'); const on = () => setPhone(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  useEffect(() => {
    const el = split.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSplitH(el.getBoundingClientRect().height));
    ro.observe(el);
    return () => ro.disconnect();
  }, [blocked]);
  // Stacked (phones and iPad portrait): when the pieces leave room, the panel
  // shrinks to its cards and the preview grows (Quality Reviewer, 2026-12-05).
  const [stacked, setStacked] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches);
  useEffect(() => { const m = window.matchMedia('(max-width: 1023px)'); const on = () => setStacked(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  const tight = (phone || stacked) && tab === 'edit' && splitH ? spare : 0;
  // The panel's row as the usual 0.38 : 1 split makes it (1rem gap), less the spare room.
  const panelRow = (splitH - 16) / 1.38;
  useEffect(() => {
    const el = previewBox.current;
    if (!el) return;
    const wide = window.matchMedia('(min-width: 1024px)');
    const measure = () => setPreviewH(wide.matches ? el.getBoundingClientRect().height : undefined);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    wide.addEventListener('change', measure);
    return () => { ro.disconnect(); wide.removeEventListener('change', measure); };
  }, [blocked]);
  const [picked, setView] = useState<PreviewView>(views[0].id);
  // Always one of this game's screens (board sizes start on the first size).
  const view = views.some((v) => v.id === picked) ? picked : views[0].id;
  // Tall screens show more pieces a page, so there is no empty space.
  const [tall, setTall] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-height: 860px)').matches);
  useEffect(() => { const m = window.matchMedia('(min-height: 860px)'); const on = () => setTall(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  // Every piece is an upload card, the question background too (owner,
  // 2026-12-04: "shown like every other upload"); it is in every game's pieces.
  const shownPieces = game.themePieces;
  // The eyedropper under the preview (owner, 2026-12-05): tap it, tap a color in
  // the game, and it goes to a color piece (asked which one when there are two).
  const colorSpecs = game.themePieces.filter((p) => p.colorOnly);
  const [dropper, setDropper] = useState(false);
  const [dropped, setDropped] = useState<string | null>(null);
  // The row under the preview can wrap on a phone; the preview leaves room for its real height (reviewer, 2026-12-05).
  const menuRow = useRef<HTMLDivElement>(null);
  const [menuH, setMenuH] = useState(0);
  useEffect(() => {
    const el = menuRow.current;
    if (!el) return;
    const fit = () => setMenuH(el.offsetHeight);
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The first choice takes focus when the "which piece" box opens.
  const firstChoice = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (dropped) firstChoice.current?.focus(); }, [dropped]);
  // Read on click, the last event of a tap, so the same finger never also
  // answers the box that opens (reviewer, 2026-12-05: touch on iPads).
  function sample(e: React.MouseEvent<HTMLDivElement>) {
    const box = previewBox.current, cover = e.currentTarget;
    if (!box) return;
    cover.style.display = 'none';
    box.classList.add('picking');
    const c = colorAt(e.clientX, e.clientY, box);
    box.classList.remove('picking');
    cover.style.display = '';
    if (!c) return;
    setDropper(false);
    if (colorSpecs.length === 1) setPieceColor(colorSpecs[0].id, c);
    else setDropped(c);
  }
  // Every default power-up is a piece of its own (owner, 2026-12-05: "all
  // default power ups are required to be on the theme builder"), the same
  // card as every other piece plus its name, keyed like its template page.
  const classicItems = useMemo(() => defaultItems(game.items), [game]);
  const itemPieces = useMemo(() => itemPages(game.items, game.themePieces), [game]);
  const items = draftItems(game.items, draft.items);
  const itemAt = (id: string) => itemPieces.findIndex((p) => p.id === id);
  const artOf = (id: string) => { const i = itemAt(id); return i >= 0 ? ownItemImage(classicItems[i], items[i]) : draft.pieces[id]?.image; };
  function setItem(i: number, patch: Partial<ThemeItem>) {
    touched.current = true;
    setDraft((d) => { const list = draftItems(game.items, d.items); list[i] = { ...list[i], ...patch }; return { ...d, items: list }; });
  }
  // `setting`: the piece's marked setting (null clears it; a new upload or a
  // removed picture clears it, so a new background asks for its entrance again).
  function setPiece(id: string, image: string | undefined, setting?: PieceSetting | null) {
    if (itemAt(id) >= 0) { setItem(itemAt(id), { image }); return; }
    touched.current = true;
    setDraft((d) => {
      const pieces = { ...d.pieces, [id]: { ...d.pieces[id], image } };
      if (!image) delete pieces[id].image;
      if (setting) pieces[id].setting = setting; else if (setting === null || !image) delete pieces[id].setting;
      const next = { ...d, pieces };
      if (id === 'background') next.backdrop = image ? { kind: 'image', src: image, alt: `${d.name || game.name} background` } : { kind: 'color' };
      return next;
    });
  }
  // A color piece keeps only its color (owner, 2026-12-05).
  function setPieceColor(id: string, color: string) {
    touched.current = true;
    setDraft((d) => ({ ...d, pieces: { ...d.pieces, [id]: { ...d.pieces[id], color } } }));
  }
  // Every picture is cut out for its piece (teacher, 2026-11-01): a photo
  // of a template page (any version) or of a drawing on paper.
  // The last file picked for each piece this visit, so flipping its
  // see-through switch cuts it again (teacher, 2026-11-16).
  const files = useRef(new Map<string, File>());
  const isClear = (piece: ThemePieceSpec) => (itemAt(piece.id) >= 0 ? items[itemAt(piece.id)]?.clear : draft.pieces[piece.id]?.clear) ?? !isSolid(piece);
  async function upload(piece: ThemePieceSpec, file: File | undefined, clear = isClear(piece)) {
    if (!file) return;
    files.current.set(piece.id, file);
    setBusy(true); setStatus(t('builder.cutting'));
    try {
      const art = await cutPhotoForPiece(file, piece, isRound(piece), !clear);
      if (art) { setPiece(piece.id, art, null); void saveOriginal(draft.id, piece.id, art); setStatus(''); } else setStatus(t('builder.cutEmpty'));
    } catch (e) { setStatus(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }
  function toggleClear(piece: ThemePieceSpec) {
    const clear = !isClear(piece);
    if (itemAt(piece.id) >= 0) setItem(itemAt(piece.id), { clear });
    else { touched.current = true; setDraft((d) => ({ ...d, pieces: { ...d.pieces, [piece.id]: { ...d.pieces[piece.id], clear } } })); }
    const file = files.current.get(piece.id);
    const msg = t(clear ? 'builder.clearOn' : 'builder.solidOn', { piece: piece.label });
    if (file && artOf(piece.id)) void upload(piece, file, clear);
    else setStatus(artOf(piece.id) ? `${msg} ${t('builder.clearReupload')}` : msg);
  }
  async function save() {
    const theme = { ...classicLook(draft), ...(game.items ? { items: themeItems(game.items, draft.items) } : {}), name: draft.name.trim(), designedBy: draft.designedBy?.trim() || (owner ? 'Gamify' : teacherUsername() || undefined), studentDesigner: undefined };
    await saveMadeTheme(theme);
    setDraft(theme); // keep what was saved (credit names) in the open design
    reload();
    setParams({ id: theme.id });
    setStatus(t('builder.saved', { name: theme.name }));
  }
  async function remove() {
    await deleteMadeTheme(draft.id);
    void saveDraft(gameId, null);
    reload();
    setDraft(blankTheme(gameId, owner));
    setParams({});
    setStatus(t('builder.deleted'));
  }

  return (
    <>
      {drawing && (
        <Suspense fallback={null}>
          <DrawStudio piece={drawing} image={artOf(drawing.id)} original={original} onClose={() => setDrawing(null)}
            setting={draft.pieces[drawing.id]?.setting} startOnSetting={onSetting}
            onSave={(img, setting) => { setPiece(drawing.id, img, setting); setDrawing(null); setStatus(''); }} />
        </Suspense>
      )}
      {/* One bar across the top (approved /brand Theme Builder, 2026-11-25):
          back to every game, the logo, the theme's name, Save and the design
          tabs. It wraps on narrow screens and never scrolls sideways. */}
      <h1 className="sr-only">{t('builder.designsFor', { game: game.name })}</h1>
      <div className="shrink-0 mb-3 flex flex-wrap items-center gap-2 bg-surface border-bold border-border rounded-panel p-2 min-w-0" style={{ boxShadow: 'var(--shadow-sticker)' }}>
        <Link to={base} aria-label={owner ? t('builder.allGames') : t('builder.backToBuilder')} title={owner ? t('builder.allGames') : t('builder.backToBuilder')}
          className="w-11 h-11 shrink-0 rounded-full grid place-items-center border-std border-border bg-white hover:bg-surface-hover text-text"><ArrowLeft weight="bold" size={20} /></Link>
        <Link to="/" aria-label={t('nav.home')} className="shrink-0 hidden sm:flex items-center min-h-11 ml-3 mr-2"><img src="/brand/gamify-wordmark.png" alt="Gamify" className="h-7 w-auto" draggable="false" /></Link>
        {!blocked && <>
          {/* The name and Save live in the Share tab (owner, 2026-11-30). */}
          {!isNew && game.modes.length > 0 && <IconButton label={t('builder.tryIt')} onClick={() => navigate(`/games/${gameSlug(gameId)}`)}><Play weight="fill" size={18} /></IconButton>}
          {!isNew && <IconButton variant="danger" label={t('builder.delete')} onClick={() => { if (window.confirm(t('builder.deleteConfirm', { name: draft.name }))) void remove(); }}><Trash weight="bold" size={18} /></IconButton>}
          {/* Paper, pictures and colors are tabs, and long lists turn pages, so the builder never scrolls. */}
          {/* Narrow and right-aligned, so the bar is not crowded (owner, 2026-12-04). */}
          <Tabs size="sm" fill panelIds className="ml-auto basis-full sm:basis-auto w-full sm:w-[min(30rem,100%)] min-w-0" label={t('builder.tabsLabel')} value={tab} onChange={setTab}
            options={(['download', 'edit', 'share'] as const).map((k) => ({ id: k, label: t(`builder.${k}Title`) }))} />
        </>}
      </div>

      <div ref={split} className="flex-1 min-h-0 grid gap-4 lg:gap-6 grid-rows-[minmax(0,0.38fr)_minmax(0,1fr)] lg:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]"
        style={tight ? { gridTemplateRows: `minmax(0,1fr) ${Math.round(panelRow - tight)}px` } : undefined}>
        {/* The preview, as big as the space allows, with arrows that turn
            between the screens the pieces show up on (teacher, 2026-11-18:
            no Game / Power-ups buttons, no count line). */}
        <div className="min-h-0 flex items-center justify-center gap-2 [container-type:size] lg:order-2">
          {views.length > 1 && <PageTurn dir="prev" label={t('builder.prevView')} onClick={() => setView(views[(views.findIndex((v) => v.id === view) - 1 + views.length) % views.length].id)} />}
          <div className="flex-1 min-w-0 grid justify-items-center" style={views.length > 1 || colorSpecs.length > 0 ? { paddingBottom: Math.max(menuH + 8, 0) } : undefined}>
            {/* The dots hang under the preview, so the preview itself sits in
                the middle and the panel beside it can match its height. */}
            <div ref={previewBox} className="relative w-full" style={{ maxWidth: `calc((100cqh - ${views.length > 1 || colorSpecs.length > 0 ? `${menuH + 8}px` : '0rem'}) * 4 / 3)` }}><ThemePreview theme={draft} gameName={game.name} view={view} />
            {dropper && (
              <div className="absolute inset-0 z-10 cursor-crosshair rounded-panel grid place-items-start justify-center" onClick={sample} role="button" aria-label={t('builder.dropperTap')}>
                <span className="mt-3 px-3 py-1.5 rounded-pill border-std border-border bg-butter text-sm font-bold shadow-[0_3px_0_var(--color-border)] pointer-events-none flex items-center gap-1.5"><Eyedropper size={18} weight="bold" aria-hidden="true" />{t('builder.dropperTap')}</span>
              </div>
            )}
            {dropped && (
              <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-[rgba(29,26,51,0.35)]" role="dialog" aria-modal="true" aria-label={t('builder.dropperUse')} onKeyDown={(e) => { if (e.key === 'Escape') setDropped(null); }}>
                <div className="bg-surface border-bold border-border rounded-panel p-4 grid gap-2 shadow-[0_4px_0_var(--color-border)] max-w-[90%]">
                  <p className="font-bold flex items-center gap-2"><span className="w-8 h-8 rounded-full border-std border-border shrink-0" style={{ background: dropped }} aria-hidden="true" />{t('builder.dropperUse')}</p>
                  {colorSpecs.map((p, k) => <button type="button" ref={k === 0 ? firstChoice : undefined} key={p.id} className={buttonClasses('secondary', '', 'sm')} onClick={() => { setPieceColor(p.id, dropped); setDropped(null); }}>{p.label}</button>)}
                  <Button variant="ghost" size="sm" onClick={() => setDropped(null)}>{t('builder.dropperCancel')}</Button>
                </div>
              </div>
            )}
            {(views.length > 1 || colorSpecs.length > 0) && (
              // Named screens under the preview, tap one to jump to it (owner, 2026-11-27:
              // "easier to navigate. specifically the previews"); replaces the tiny dots.
              <div ref={menuRow} className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-max max-w-[100cqw] flex flex-wrap justify-center gap-1.5 max-sm:gap-1" role="group" aria-label={t('builder.views')}>
                {colorSpecs.length > 0 && (
                  <button type="button" aria-pressed={dropper} onClick={() => { setDropped(null); setDropper((d) => !d); }} data-tip={t('builder.dropper')}
                    className={`min-h-8 px-3 rounded-pill border-std text-xs font-bold whitespace-nowrap hover-pop flex items-center gap-1 ${dropper ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>
                    <Eyedropper size={16} weight="bold" aria-hidden="true" /><span className="max-sm:sr-only">{t('builder.dropper')}</span>
                  </button>
                )}
                {views.map((v) => (
                  <button key={v.id} type="button" aria-pressed={v.id === view} onClick={() => setView(v.id)}
                    className={`min-h-8 px-3 max-sm:px-2 rounded-pill border-std text-xs max-sm:text-[0.68rem] font-bold whitespace-nowrap hover-pop ${v.id === view ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>{v.label}</button>
                ))}
              </div>
            )}
            </div>
          </div>
          {views.length > 1 && <PageTurn dir="next" label={t('builder.nextView')} onClick={() => setView(views[(views.findIndex((v) => v.id === view) + 1) % views.length].id)} />}
        </div>

        {/* The menu is as tall as the preview beside it (teacher, 2026-11-19);
            the pieces on the left, the preview big on the right (approved
            /brand Theme Builder, batch 6, 2026-11-24). */}
        <div className="min-h-0 flex flex-col gap-3 lg:self-center" style={previewH ? { height: previewH } : undefined}>
          {blocked && <LimitNote><span className="flex items-center gap-2"><LockSimple weight="fill" size={20} />{blocked}</span></LimitNote>}
          {!blocked && (
          <Panel className={`${tab === 'download' ? 'lg:flex-1' : 'flex-1'} min-h-0 flex flex-col gap-3 !p-4`}>
            <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className={`@container ${tab === 'download' ? 'lg:flex-1' : 'flex-1'} min-h-0 overflow-y-auto grid gap-3 p-1.5 -m-1.5 ${tab === 'download' ? 'content-start lg:content-stretch lg:grid-rows-[1fr_auto]' : 'content-start'}`}>
              {tab === 'download' && (
                <>
                  {/* Stacked, filling the panel (owner, 2026-12-04: "stacked instead of side by side"). */}
                  <div className="grid lg:grid-rows-2 gap-3 min-h-0">
                    <div className="rounded-input border-std border-border p-4 sm:p-5 grid gap-3 content-center">
                      <p className="font-display text-lg flex items-center gap-2"><Printer weight="fill" size={22} aria-hidden="true" />{t('builder.dl.print')}</p>
                      <p className="text-sm font-semibold">{t('builder.dl.printText')}</p>
                      <div className="flex flex-wrap gap-2">
                        {/* The printable pages as one PDF, ready to print at 100% (owner, 2026-12-04: "the blank pages button needs to turn into download pdf"). */}
                        <Button variant="main" className="hover-pop" disabled={dl === t('builder.dl.making')}
                          onClick={async () => {
                            setDl(t('builder.dl.making'));
                            try {
                              const [{ fileSlug, saveFile }, { templatePieces }, { printPagesPdf }] = await Promise.all([import('./download'), import('./template'), import('./printPdf')]);
                              saveFile(await printPagesPdf(game.name, templatePieces(game)), `${fileSlug(game.name)}-theme-printable-pages.pdf`);
                              setDl(t('builder.dl.ready'));
                            } catch { setDl(t('builder.dl.failed')); }
                          }}><DownloadSimple weight="bold" size={20} />{t('builder.dl.blank')}</Button>
                        {GAMES.some((g) => g.id === gameId) && <Link to={guidePath(gameId, true)} className={buttonClasses('secondary', 'hover-pop')}><BookOpen weight="bold" size={18} />{t('builder.dl.guide')}</Link>}
                      </div>
                    </div>
                    <div className="rounded-input border-std border-border p-4 sm:p-5 grid gap-3 content-center">
                      <p className="font-display text-lg flex items-center gap-2"><DownloadSimple weight="bold" size={22} aria-hidden="true" />{t('builder.dl.digital')}</p>
                      <p className="text-sm font-semibold">{t('builder.dl.digitalText')}</p>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="main" className="hover-pop" disabled={dl === t('builder.dl.making')}
                          onClick={async () => {
                            setDl(t('builder.dl.making'));
                            const [{ fileSlug, saveFile }, { templatePieces }, { templatePdf }] = await Promise.all([import('./download'), import('./template'), import('./templatePdf')]);
                            saveFile(new Blob([templatePdf(templatePieces(game))], { type: 'application/pdf' }), `${fileSlug(game.name)}-theme-digital-design.pdf`);
                            setDl(t('builder.dl.ready'));
                          }}><DownloadSimple weight="bold" size={20} />{t('builder.dl.pdf')}</Button>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm font-bold empty:hidden" role="status">{dl}</p>
                </>
              )}
              {tab === 'edit' && (
                <>
                  {shownPieces.length === 0 && itemPieces.length === 0 && <p className="font-bold text-sm text-muted">{t('builder.noPieces')}</p>}
                  <Pages key="edit" per={tall ? 12 : 8} tall={shownPieces.length} given={tight} onSpare={setSpare} items={[
                    ...shownPieces.map((p) => p.colorOnly ? <ColorPieceCard key={p.id} piece={p} color={draft.pieces[p.id]?.color ?? p.color ?? '#4b2fc9'} onColor={(c) => setPieceColor(p.id, c)} /> : <PieceCard key={p.id} piece={p} image={draft.pieces[p.id]?.image} needs={needsSetting(p, draft)} clear={isClear(p)} onClearBg={() => toggleClear(p)} onFile={(f) => void upload(p, f)} onDraw={() => setDrawing(p)} onClear={() => { setPiece(p.id, undefined); void saveOriginal(draft.id, p.id, undefined); }} />),
                    ...itemPieces.map((p, i) => <PieceCard key={p.id} piece={p} image={artOf(p.id)} clear={isClear(p)} onClearBg={() => toggleClear(p)} onFile={(f) => void upload(p, f)} onDraw={() => setDrawing(p)} onClear={() => { setPiece(p.id, undefined); void saveOriginal(draft.id, p.id, undefined); }}
                      name={{ value: items[i]?.name ?? '', fallback: classicItems[i].name, onChange: (name) => setItem(i, { name }) }} />),
                  ]} />
                </>
              )}
              {tab === 'share' && (
                <>
                  <ShareTab theme={draft} mine={themes} tier={tier} saved={!isNew} problems={problems.length > 0}
                    defaultCredit={owner ? 'Gamify' : teacherUsername()} canSave={!blocked && problems.length === 0 && !!draft.name.trim()} onSave={() => void save()}
                    onDraft={(patch) => setDraft((d) => ({ ...d, ...patch }))}
                    onChange={async (next) => { setDraft(next); if (!isNew) { await saveMadeTheme(next); reload(); } }} />
                </>
              )}
            </div>
            {problems.length > 0 && (
              <div className="shrink-0 grid gap-1 rounded-input border-std border-danger/60 bg-danger/10 p-2">
                {problems.map((p) => <p key={p} className="font-bold text-sm flex items-center gap-2"><WarningCircle weight="fill" size={18} color="#9b2c3a" className="shrink-0" />{p}</p>)}
              </div>
            )}
            <p role="status" aria-live="polite" className="shrink-0 font-bold text-sm empty:hidden">{status}</p>
          </Panel>
          )}
        </div>
      </div>
    </>
  );
}

// A grid that turns pages instead of growing (two columns on wider
// screens). It holds as many rows as fit the space left in the tab, so the
// builder never scrolls (teacher, 2026-10-31); `per` is the most per page.
// `tall`: cards from this index on are taller (the power-ups, owner
// 2026-11-28: pieces and power-ups share one page-turn list); they get pages
// of their own, so a page never mixes the two sizes.
// `onSpare`: the room left under the last row of cards (measured as if the
// panel had given none back through `given`, so it never swings).
function Pages({ items, per, tall = items.length, given = 0, onSpare }: { items: ReactNode[]; per: number; tall?: number; given?: number; onSpare?: (px: number) => void }) {
  const [page, setPage] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ short: per, tall: 2, cardShort: 0, cardTall: 0 });
  const shortN = Math.min(tall, items.length), tallN = items.length - shortN;
  const pages: [number, number][] = [];
  for (let i = 0; i < shortN; i += fit.short) pages.push([i, Math.min(shortN, i + fit.short)]);
  for (let i = shortN; i < items.length; i += fit.tall) pages.push([i, Math.min(items.length, i + fit.tall)]);
  if (!pages.length) pages.push([0, 0]);
  const at = Math.min(page, pages.length - 1);
  const onTall = pages[at][0] >= shortN && tallN > 0;
  useEffect(() => {
    const el = ref.current;
    const panel = el?.closest('[role=tabpanel]') as HTMLElement | null;
    if (!el || !panel) return;
    const measure = () => {
      const grid = el.firstElementChild as HTMLElement;
      const card = grid.firstElementChild as HTMLElement | null;
      if (!card) return;
      const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const gap = 12;
      const room = panel.getBoundingClientRect().bottom - el.getBoundingClientRect().top - 56 + given;
      const h = Math.max(...[...grid.children].map((c) => (c as HTMLElement).getBoundingClientRect().height));
      const n = Math.max(1, Math.floor((room + gap) / (h + gap))) * cols;
      // The fullest page decides, so turning pages never moves the panel.
      const most = Math.min(onTall ? Math.max(1, n) : Math.max(1, Math.min(per, n)), onTall ? tallN : shortN) || 1;
      const used = Math.ceil(most / cols) * (h + gap) - gap;
      onSpare?.(Math.max(0, Math.floor(room - used)));
      setFit((f) => {
        const next = onTall ? { ...f, tall: Math.max(1, n), cardTall: h } : { ...f, short: Math.max(1, Math.min(per, n)), cardShort: h };
        return next.short === f.short && next.tall === f.tall ? f : next;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(panel);
    return () => ro.disconnect();
  }, [per, items.length, onTall, given]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = pages.length;
  return (
    <div ref={ref} className="grid gap-3">
      {/* Two columns of cards (teacher, 2026-11-19). */}
      <div className="grid grid-cols-2 gap-3 items-start">{items.slice(pages[at][0], pages[at][1])}</div>
      {total > 1 && (
        <div className="flex items-center gap-2">
          <Button aria-label={t('builder.prevPage')} disabled={at === 0} onClick={() => setPage(at - 1)} className="w-11 !px-0"><CaretLeft weight="bold" size={18} /></Button>
          <span className="font-bold text-sm" aria-live="polite">{t('builder.pageOf', { n: at + 1, total })}</span>
          <Button aria-label={t('builder.nextPage')} disabled={at === total - 1} onClick={() => setPage(at + 1)} className="w-11 !px-0"><CaretRight weight="bold" size={18} /></Button>
        </div>
      )}
    </div>
  );
}

// The checkerboard that means "see-through", like in drawing apps.
const CHECKER = { backgroundColor: '#ffffff', backgroundImage: 'conic-gradient(#c4c7d1 25%, transparent 0 50%, #c4c7d1 0 75%, transparent 0)', backgroundSize: '10px 10px' };

// One card for every piece, the power-ups too (owner, 2026-12-05: power-up
// cards look like the "Question background" card; universal means
// universal). `name`: a power-up's name field takes the title's place, so it
// can be renamed; left blank it keeps the default name.
function PieceCard({ piece, image, needs = false, clear, onClearBg, onFile, onDraw, onClear, name }: { piece: ThemePieceSpec; image?: string; needs?: boolean; clear: boolean; onClearBg: () => void; onFile: (f: File | undefined) => void; onDraw: () => void; onClear: () => void; name?: { value: string; fallback: string; onChange: (name: string) => void } }) {
  const ref = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  return (
    <div className={`rounded-input border-std p-2 grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-1.5 ${needs ? 'border-[#e53935] bg-surface' : image ? 'border-success bg-surface' : 'border-border-soft bg-surface'} ${drag ? 'ring-4 ring-border ring-offset-4 ring-offset-paper' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}>
      <button type="button" onClick={() => ref.current?.click()} aria-label={t('builder.uploadPiece', { piece: piece.label })}
        className={`relative shrink-0 w-12 h-12 border-std border-dashed border-border-soft flex items-center justify-center overflow-hidden ${isRound(piece) ? 'rounded-full' : 'rounded-input'}`}>
        {image ? <img src={image} alt="" className={`w-full h-full ${clear ? 'object-contain' : 'object-cover'}`} style={clear ? CHECKER : undefined} /> : <UploadSimple weight="bold" size={22} className="text-muted" />}
        {/* A background shows where the game board will cover it, before and
            after an upload (teacher, 2026-12-04). */}
        {image && !clear && <ZonesOverlay piece={piece} labels={false} slice opacity={0.8} />}
      </button>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
      {/* Only the title shows; what the piece is and its size are hover
          text (teacher, 2026-11-18). */}
      {/* Two columns of cards (teacher, 2026-11-19): the title gets its own
          line under the picture and buttons, so words never split. */}
      <div className="min-w-0 col-span-3 row-start-2" data-tip={`${piece.hint} (${piece.width} x ${piece.height})`}>
        {name
          ? <p className="flex items-center gap-1.5 min-w-0"><input value={name.value} maxLength={30} onChange={(e) => name.onChange(e.target.value)} placeholder={name.fallback} aria-label={t('builder.items.name', { name: name.fallback })} className={fieldClasses('sm', 'w-full min-w-0')} />{image && <CheckCircle weight="fill" size={16} color="#1f7a45" className="shrink-0" aria-label={t('builder.done')} />}</p>
          : <p className="font-bold text-sm leading-tight flex items-center gap-1.5 min-w-0"><span className="">{piece.label}</span>{needs && <span className="text-[#e53935] font-black text-base leading-none" aria-hidden="true" data-tip={t('builder.setting.needed', { piece: piece.label, setting: piece.setting!.label.toLowerCase() })}>*</span>}{image && !needs && <CheckCircle weight="fill" size={16} color="#1f7a45" className="shrink-0" aria-label={t('builder.done')} />}</p>}
        <p className="sr-only">{piece.hint} {piece.width} x {piece.height}</p>
      </div>
      {/* Small buttons (teacher, 2026-11-16): draw, see-through on or off, remove. */}
      <div className="shrink-0 flex gap-1 col-start-3">
        {/* A required setting still to draw turns the paintbrush red (owner, 2026-12-05). */}
        <IconButton variant="main" className={`!w-8 !h-8 ${needs ? '!bg-[#e53935] !text-white' : ''}`} label={needs ? t('builder.setting.needed', { piece: piece.label, setting: piece.setting!.label.toLowerCase() }) : t('builder.drawPiece', { piece: piece.label })} onClick={onDraw}><PaintBrush weight="fill" size={15} /></IconButton>
        <button type="button" onClick={onClearBg} aria-pressed={clear} aria-label={t(clear ? 'builder.clearPiece' : 'builder.solidPiece', { piece: piece.label })} data-tip={t(clear ? 'builder.clearPiece' : 'builder.solidPiece', { piece: piece.label })}
          className="shrink-0 w-8 h-8 rounded-full border-std border-border active:scale-95 motion-safe:transition"
          // The whole circle shows the choice (owner, 2026-11-28): solid is a solid black circle, see-through is gray checks inside the black ring.
          style={clear ? { ...CHECKER, backgroundSize: '8px 8px' } : { background: '#1d1a33' }} />
        {image && <IconButton className="!w-8 !h-8" label={t('builder.removePiece', { piece: piece.label })} onClick={onClear}><Trash weight="bold" size={14} /></IconButton>}
      </div>
    </div>
  );
}

// A color piece (owner, 2026-12-05): parts that change size with the board or
// the players get a color, never an upload or the paintbrush. One color
// picker, any color ("it should always just be a random color selector"); the
// eyedropper under the preview takes a color from the game itself.
function ColorPieceCard({ piece, color, onColor }: { piece: ThemePieceSpec; color: string; onColor: (c: string) => void }) {
  return (
    <div className="rounded-input border-std border-border-soft bg-surface p-2 grid gap-1.5 content-start" data-tip={piece.hint}>
      <p className="font-bold text-sm leading-tight">{piece.label}</p>
      <p className="sr-only">{piece.hint}</p>
      <label className="relative min-h-11 rounded-pill border-std border-border cursor-pointer flex items-center justify-center hover-pop shadow-[0_3px_0_var(--color-border)]" style={{ background: color }}>
        <span className="px-2 py-0.5 rounded-pill bg-surface border-std border-border text-xs font-bold tabular-nums uppercase">{color}</span>
        <span className="sr-only">{t('builder.pieceColor', { piece: piece.label })}</span>
        <input type="color" value={color} onChange={(e) => onColor(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
      </label>
    </div>
  );
}

// The Share tab (owner, 2026-11-30: "simple and easy ... give it a header"):
// 1 the name and Save, 2 who it is credited to, 3 just my classes or the
// public gallery, then, only for public: a permission check, tags and
// special days, and the challenge.
function ShareTab({ theme, mine, tier, saved, problems, defaultCredit, canSave, onSave, onDraft, onChange }: { theme: GameTheme; mine: GameTheme[]; tier: EntryTier; saved: boolean; problems: boolean; defaultCredit: string; canSave: boolean; onSave: () => void; onDraft: (patch: Partial<GameTheme>) => void; onChange: (th: GameTheme) => void }) {
  const inGallery = !!theme.gallery && theme.gallery.status !== 'declined' && theme.gallery.status !== 'revise';
  const [goPublic, setGoPublic] = useState(inGallery);
  // Only a complete theme goes public (owner, 2026-12-05): every piece and
  // power-up needs its own picture; names can stay. Just my classes never needs it.
  const missing = useMemo(() => missingArt(theme), [theme]);
  const ready = saved && !problems && missing.length === 0;
  const tags = theme.tags ?? [];
  const opt = (on: boolean) => `min-h-12 px-4 rounded-input border-std font-bold text-left ${on ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`;
  // The full automatic check, pictures included (queue 330), before it goes public.
  const publish = async () => { const r = await autoReviewFull(theme); onChange({ ...theme, gallery: { status: r.lane === 'approve' ? 'approved' : r.lane === 'strike' ? 'declined' : 'pending', at: new Date().toISOString(), by: r.lane === 'hold' ? undefined : 'ai', note: r.lane === 'hold' ? undefined : r.why, reason: r.lane === 'strike' ? 'other' : undefined }, challenge: r.lane !== 'strike' && !!theme.challenge }); };
  const special = new Set(SPECIAL_DAYS.map((d) => d.tag));
  return (
    <div className="grid gap-5">
      {/* No header, no top Save, no hint lines (owner, 2026-12-04); Save and Publish sit at the very bottom. */}
      <label className="grid gap-2 font-bold">{t('builder.name')}
        <input id="theme-name" value={theme.name} maxLength={40} onChange={(e) => onDraft({ name: e.target.value })} placeholder={t('builder.namePlaceholder')} className={fieldClasses('md', 'w-full')} />
      </label>
      <div className="grid gap-2">
        <span className="font-bold inline-flex items-center gap-1.5">
          <label htmlFor="theme-creator">{t('builder.creator')}</label>
          <span tabIndex={0} role="img" aria-label={t('builder.creatorTip')} data-tip={t('builder.creatorTip')} className="inline-grid place-items-center text-muted cursor-help"><Info weight="bold" size={18} /></span>
        </span>
        <input id="theme-creator" value={theme.designedBy ?? defaultCredit} maxLength={40} onChange={(e) => onDraft({ designedBy: e.target.value })} className={fieldClasses('md', 'w-full')} />
      </div>
      <div className="grid gap-2">
        <p className="font-bold m-0">{t('builder.whoPlays')}</p>
        <div className="grid sm:grid-cols-2 gap-2" role="radiogroup" aria-label={t('builder.whoPlays')}>
          <button type="button" role="radio" aria-checked={!goPublic} className={opt(!goPublic)} onClick={() => { setGoPublic(false); onChange({ ...theme, gallery: undefined, challenge: false, tags: tags.filter((x) => !special.has(x)) }); }}>{t('builder.shareClass')}</button>
          <button type="button" role="radio" aria-checked={goPublic} className={opt(goPublic)} onClick={() => setGoPublic(true)}>{t('builder.shareGallery')}</button>
        </div>
      </div>
      {goPublic && (
        <div className="grid gap-4 rounded-input border-std border-border-soft p-4">
          {/* Permission first (owner, 2026-11-30: "add confirmation for share to public for permission slip"). */}
          <label className="inline-flex items-start gap-2 font-bold text-sm">
            <input type="checkbox" className="w-5 h-5 mt-0.5 shrink-0" checked={!!theme.permissionOnFile} onChange={(e) => onChange({ ...theme, permissionOnFile: e.target.checked })} />
            <span>{t('builder.publicPermission')} <Link to="/challenge/permission" target="_blank">{t('builder.permissionLink')}</Link></span>
          </label>
          <TagPicker value={tags} onChange={(next) => onChange({ ...theme, tags: next })} specials />
          {theme.gallery && <p className="text-sm font-bold rounded-input bg-surface-2 p-2 m-0" role="status">{t(`builder.gallery.${theme.gallery.status}` as StringKey)}{theme.gallery.reason ? ` ${t(`gallery.reason.${theme.gallery.reason}` as StringKey)}` : ''}{theme.gallery.note ? ` ${t('builder.gallery.note', { note: theme.gallery.note })}` : ''}</p>}
          <label className="inline-flex items-center gap-2 font-bold min-h-11">
            <input type="checkbox" className="w-5 h-5" checked={!!theme.challenge} onChange={(e) => onChange({ ...theme, challenge: e.target.checked })} />
            {t('builder.shareChallenge')}
          </label>
          {theme.challenge && (
            <div className="grid gap-2">
              <label className="grid gap-1 font-bold">{t('builder.challengeDay')}
                <select value={theme.challengeDay ?? ''} disabled={!!theme.gallery && !!theme.challengeDay} onChange={(e) => onChange({ ...theme, challengeDay: e.target.value || undefined })} className={fieldClasses('md', 'max-w-md')}>
                  <option value="">{t('builder.challengeDayPick')}</option>
                  {SPECIAL_DAYS.filter((d) => isOpen(d) || d.tag === theme.challengeDay).map((d) => {
                    const full = d.tag !== theme.challengeDay && entryLimitReached(mine, tier, d.tag, theme.gameId, theme.id);
                    return <option key={d.tag} value={d.tag} disabled={full}>{d.name} ({new Date(`${d.date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}){full ? ` ${t('builder.challengeDayFull')}` : ''}</option>;
                  })}
                </select>
              </label>
              <p className="font-bold m-0">{t('builder.track')}</p>
              <div className="grid sm:grid-cols-2 gap-2" role="radiogroup" aria-label={t('builder.track')}>
                {(['studio', 'hand'] as const).map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={(theme.challengeTrack ?? 'studio') === k} className={opt((theme.challengeTrack ?? 'studio') === k)}
                    onClick={() => onChange({ ...theme, challengeTrack: k })}>{t(`builder.track.${k}`)}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {/* What is left before it can go public, right above Send (owner, 2026-12-05). */}
      {goPublic && missing.length > 0 && !inGallery && (
        <div className="grid gap-2 rounded-input border-std border-border bg-butter p-3" role="status">
          <p className="font-bold m-0 flex items-center gap-2"><WarningCircle weight="fill" size={20} className="shrink-0" aria-hidden="true" />{t('builder.publicFinish', { n: missing.length })}</p>
          <p className="text-sm font-semibold m-0">{t('builder.publicFinishHow')}</p>
          <ul className="flex flex-wrap gap-1.5 list-none p-0 m-0" aria-label={t('builder.publicStillToDo')}>
            {missing.map((m, i) => <li key={i} className="px-2.5 py-0.5 rounded-pill bg-surface border-thin border-border text-sm font-bold">{m}</li>)}
          </ul>
        </div>
      )}
      {/* Save and Publish at the very bottom (owner, 2026-12-04). */}
      <div className="flex flex-wrap gap-2 pt-1">
        <Button variant="main" disabled={!canSave} onClick={onSave}><FloppyDisk weight="bold" size={18} />{t('builder.save')}</Button>
        {goPublic && !inGallery && <Button variant="primary" disabled={!ready || !tags.length || !theme.permissionOnFile || (!!theme.challenge && !theme.challengeDay)} onClick={publish}>{t('builder.shareSend')}</Button>}
      </div>
    </div>
  );
}

// A round page-turn arrow beside the preview.
function PageTurn({ dir, label, onClick }: { dir: 'prev' | 'next'; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} data-tip={label}
      className="shrink-0 w-9 h-9 rounded-full border-std border-border bg-surface flex items-center justify-center hover:bg-butter motion-safe:active:scale-95">
      {dir === 'prev' ? <CaretLeft weight="bold" size={18} /> : <CaretRight weight="bold" size={18} />}
    </button>
  );
}
