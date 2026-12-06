import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { DownloadSimple, Printer } from '@phosphor-icons/react';
import { GameCover } from '../games/covers';
import { GAMES } from '../games/registry';
import type { GameManifest } from '../games/types';
import { t } from '../i18n';
import { ClassicPiece, ROUND_LOOK } from '../theme/builder/classicArt';
import { CrayonDieFace } from '../games/castle-quest/park';
import { ZonesOverlay } from '../theme/builder/BoardZones';
import { iconCircle, isRound, isSolid, templatePieces } from '../theme/builder/template';
import ItemArt from '../theme/ItemArt';
import { allowedItem } from '../engine/powerUps';
import type { ThemePieceSpec } from '../theme/types';
import { QUESTION_BACKGROUND_ID } from '../theme/questionBackground';
import { Button, buttonClasses } from '../ui/kit';
import { TemplateLock, useTemplateAccess } from '../theme/builder/templateAccess';
import { gameIdFromSlug, gameSlug, guidePath } from '../games/slug';

// Theme guides in the blog (teacher, 2026-10-28): one article per game that
// shows every piece of the Classic look on screen, with what it is, its exact
// size and what it needs, plus the blank templates to download. The Classic
// art is only shown, never handed out: no Classic files anywhere.


export type PieceKind = 'background' | 'question' | 'round' | 'surface' | 'object';
export function pieceKind(p: ThemePieceSpec): PieceKind {
  if (p.id === 'background') return 'background';
  // The question background (owner, 2026-12-04), on every game's guide.
  if (p.id === QUESTION_BACKGROUND_ID) return 'question';
  if (isRound(p)) return 'round';
  if (isSolid(p)) return 'surface';
  return 'object';
}

// What each kind of piece needs, in plain words.
export function pieceTips(p: ThemePieceSpec): string[] {
  const kind = pieceKind(p);
  const tips = [t(`guide.tip.${kind}`)];
  if (kind === 'object') tips.push(t('guide.tip.transparent'));
  if (kind === 'surface' || kind === 'background') tips.push(t('guide.tip.contrast'));
  // Widescreen is the recommended view (owner, 2026-12-05).
  // A tall background (Bowling's alley) is designed tall, at its own size.
  if (kind === 'background') tips.push(t(p.width > p.height ? 'guide.tip.wide' : 'guide.tip.tall'));
  if (p.covered?.some((z) => z.card)) tips.push(t('guide.tip.cardZone'));
  else if (p.covered?.length) tips.push(t('guide.tip.boardZone'));
  if (p.color) tips.push(t('guide.tip.color'));
  return tips;
}

export const guideGames = (): GameManifest[] => GAMES;


// A look at the Classic piece: drawn on screen, small, marked Example.
function ClassicLook({ piece, gameId }: { piece: ThemePieceSpec; gameId: string }) {
  // The die's six sides in one row, its real shape (a strip, 1 to 6 left to
  // right), big enough to read, the badge clear of them (Art Director, 2026-12-06).
  if (gameId === 'castle-quest' && piece.id === 'dice') return (
    <span className="relative grid grid-cols-6 gap-2 w-full select-none" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6].map((v) => <span key={v} className="w-full aspect-square"><CrayonDieFace value={v} size="100%" /></span>)}
      <span className="absolute -top-2 -left-2 px-1.5 rounded-pill bg-surface border-std border-border text-[10px] max-sm:text-[13px] font-bold tracking-wide">{t('guide.example')}</span>
    </span>
  );
  const max = 150;
  const k = Math.min(max / piece.width, max / piece.height);
  return (
    <span className="relative inline-block select-none" style={{ width: piece.width * k, height: piece.height * k }} aria-hidden="true" onContextMenu={(e) => e.preventDefault()}>
      <svg width={piece.width * k} height={piece.height * k} viewBox={`0 0 ${piece.width} ${piece.height}`} className="pointer-events-none" style={isRound(piece) ? { clipPath: 'circle(50%)' } : undefined}>
        <ClassicPiece piece={piece} gameId={gameId} />
      </svg>
      {/* Where the game board goes on a background (teacher, 2026-12-04),
          exactly as the template shows it: solid black, nothing else. */}
      <ZonesOverlay piece={piece} labels={false} />
      <span className="absolute -top-2 -left-2 px-1.5 rounded-pill bg-surface border-std border-border text-[10px] max-sm:text-[13px] font-bold tracking-wide">{t('guide.example')}</span>
    </span>
  );
}

// The old theme guide address opens the one guide, at its design part.
export function ThemeGuidePage() {
  const gameId = gameIdFromSlug(useParams().gameId);
  return <Navigate to={gameId ? guidePath(gameId, true) : '/blog?tag=howto'} replace />;
}

// How to design this game's theme: the second half of the game's one guide
// (owner, 2026-12-05: "Make only one main guide for each game").
export function ThemeGuideSection({ game }: { game: GameManifest }) {
  const [dl, setDl] = useState('');
  const access = useTemplateAccess(game.id);
  const items = game.items;
  // Power-ups are circles the size of the player icons (queue 305).
  const powerD = items ? iconCircle(game.themePieces) ?? Math.min(items.width, items.height) : 0;
  async function zip() {
    if (access !== 'ok') return;
    setDl(t('builder.dl.making'));
    const [{ fileSlug, saveFile }, { templatePdf }] = await Promise.all([import('../theme/builder/download'), import('../theme/builder/templatePdf')]);
    saveFile(new Blob([templatePdf(templatePieces(game))], { type: 'application/pdf' }), `${fileSlug(game.name)}-theme-digital-design.pdf`);
    setDl(t('builder.dl.ready'));
  }
  return (
      <section id="design" className="scroll-mt-24 grid gap-6" aria-labelledby="design-title">
        {/* Lines up with the article above it (Quality Reviewer, 2026-12-05). */}
        <div className="grid gap-2 w-full max-w-[47.5rem] mx-auto">
          <h2 id="design-title" className="font-heading font-bold text-2xl sm:text-3xl">{t('guide.designTitle')}</h2>
          <p className="text-lg font-semibold max-w-3xl">{t('guide.intro', { game: game.name })}</p>
        </div>
        {/* The theme guide is for paid plans; Game Show's is free (owner,
            2026-12-05: "theme guides should only be availabel to paid plans
            except for the game show one which is availble for free"); the free
            one is for free users with an account and every paid plan (owner,
            2026-12-05), so signed-out visitors are asked to sign in. */}
        {access !== 'ok' ? (
          <div className="bg-butter border-bold border-border rounded-panel p-5 grid gap-3 w-full max-w-[47.5rem] mx-auto" style={{ boxShadow: 'var(--shadow-sticker)' }}>
            <p className="font-semibold">{t('guide.lockedSub', { n: game.themePieces.length + (items?.classic.filter(allowedItem).length ?? 0) })}</p>
            {access === 'loading' ? null : <TemplateLock access={access} />}
          </div>
        ) : <>
        {/* The Classic example beside every piece and its size (the /brand
            Theme guide mockup). Classic is shown on screen only, marked
            Example, never handed out. */}
        <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-6 items-start">
          <figure className="m-0 grid gap-3 lg:sticky lg:top-24">
            <span className="relative block rounded-panel overflow-hidden border-bold border-border select-none" style={{ boxShadow: 'var(--shadow-sticker)' }} onContextMenu={(e) => e.preventDefault()}>
              <GameCover gameId={game.id} className="aspect-[10/9] w-full pointer-events-none" />
              <span className="absolute left-3 top-3 px-3 py-1 rounded-pill bg-butter border-std border-border font-bold text-sm">{t('guide.exampleTag')}</span>
            </span>
            <figcaption className="font-semibold leading-relaxed">{t('guide.classicNote')}</figcaption>
          </figure>
          <div className="grid gap-4 content-start">
            <nav aria-label={t('guide.atGlance')} className="grid gap-2">
              <h3 className="font-heading font-bold text-xl">{t('guide.atGlance')}</h3>
              <ul className={`grid gap-2 list-none p-0 m-0 ${game.themePieces.filter((p) => !p.colorOnly).length > 8 ? 'sm:grid-cols-2' : ''}`}>
                {game.themePieces.filter((p) => !p.colorOnly).map((p) => (
                  <li key={p.id}><a href={`#piece-${p.id}`} className="hover-lift bg-surface border-std border-border rounded-input px-3 py-2 grid grid-cols-[1fr_auto] gap-x-3 items-center no-underline text-text" style={{ boxShadow: 'var(--shadow-sticker)' }}>
                    <span className="font-bold leading-tight">{p.label}</span>
                    <span className="px-2.5 py-0.5 rounded-pill bg-lavender border-thin border-border text-xs font-bold whitespace-nowrap">{t('guide.size', { w: p.width, h: p.height })}</span>
                  </a></li>
                ))}
              </ul>
            </nav>
            <section className="bg-butter border-bold border-border rounded-panel p-5 grid gap-3" style={{ boxShadow: 'var(--shadow-sticker)' }} aria-labelledby="guide-dl">
              <h3 id="guide-dl" className="font-heading font-bold text-2xl">{t('guide.dlTitle')}</h3>
              <p className="font-semibold">{t('guide.dlSub')}</p>
              <TemplateLock access={access} />
              {access === 'ok' && <div className="flex flex-wrap gap-2">
                <Link to={`/blog/themes/${gameSlug(game.id)}/print`} className={buttonClasses('main', 'hover-pop')}><Printer weight="bold" size={20} />{t('guide.dlPrint')}</Link>
                <Button variant="secondary" className="hover-pop" disabled={!!dl && dl !== t('builder.dl.ready')} onClick={() => void zip()}><DownloadSimple weight="bold" size={20} />{t('guide.dlDigital')}</Button>
              </div>}
              {dl && <p className="font-bold" role="status">{dl}</p>}
              <p className="text-sm font-semibold">{t('guide.dlMaterials')}</p>
              <p className="text-sm font-semibold">{t('guide.dlThen')}</p>
            </section>
          </div>
        </div>

        <h3 className="font-heading font-bold text-2xl mt-2">{t('guide.piecesTitle')}</h3>
        {/* Square pieces pair up two to a row; every other shape (backgrounds,
            the die strip, boards) takes a whole row, so no card is left alone
            and side-by-side cards match (Quality Reviewer, 2026-12-06). */}
        <ol className="grid lg:grid-cols-2 gap-3 list-none p-0 m-0">
          {game.themePieces.filter((p) => !p.colorOnly).map((p, i) => (
            <li key={p.id} id={`piece-${p.id}`} className={`scroll-mt-24 bg-surface border-bold border-border rounded-panel p-4 grid ${p.width !== p.height ? 'lg:col-span-2' : ''} ${p.width / p.height > 3 ? '' : 'sm:grid-cols-[170px_1fr]'} gap-4 items-start`} style={{ boxShadow: 'var(--shadow-sticker)' }}>
              <span className={`flex items-center justify-center min-h-[150px] bg-surface-2 rounded-input border-std border-border-soft p-2 ${p.width / p.height > 3 ? 'w-full max-w-xl justify-self-start' : ''}`}><ClassicLook piece={p} gameId={game.id} /></span>
              <div className="grid gap-1.5">
                <h4 className="font-display text-2xl">{i + 1}. {p.label}</h4>
                <p className="font-bold">{t(`guide.what.${pieceKind(p)}`, { hint: (p.hint ?? '').replace(/\.$/, '') })}</p>
                <p className="text-sm font-bold"><span className="inline-block px-2 rounded-pill bg-butter border-std border-border mr-2">{t('guide.size', { w: p.width, h: p.height })}</span><span className="whitespace-nowrap">{isRound(p) || ROUND_LOOK.test(p.id) ? t('guide.shapeRound') : p.width === p.height ? t('guide.shapeSquare') : t('guide.shapeBox')}</span></p>
                <ul className="grid gap-1 pl-5 m-0 list-disc text-sm font-semibold">{pieceTips(p).map((tip) => <li key={tip}>{tip}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>

        {items && items.classic.some(allowedItem) && (
          <>
            <h3 className="font-heading font-bold text-2xl mt-2">{t('guide.powersTitle')}</h3>
            <p className="text-lg">{t('guide.powersSub', { w: powerD, h: powerD, see: t('builder.powerSeeThrough') })}</p>
            <ul className="grid sm:grid-cols-2 gap-3 list-none p-0 m-0">
              {items.classic.filter(allowedItem).map((it) => {
                const ability = items.abilities.find((a) => a.id === it.ability);
                return (
                  <li key={it.id} className="bg-surface border-bold border-border rounded-panel p-4 grid grid-cols-[84px_1fr] gap-3 items-center" style={{ boxShadow: 'var(--shadow-sticker)' }}>
                    <span className="relative w-20 h-20 flex items-center justify-center bg-surface-2 rounded-input border-std border-border-soft select-none" aria-hidden="true" onContextMenu={(e) => e.preventDefault()}>
                      <span className="pointer-events-none"><ItemArt item={it} size={64} still /></span>
                    </span>
                    <span className="grid gap-1">
                      {/* The Example tag sits by the name, never over the art (Classic Art Director, 2026-12-05). */}
                      <span className="flex flex-wrap items-center gap-2"><span className="font-display text-xl">{it.name}</span><span className="px-1.5 rounded-pill bg-surface border-std border-border text-[10px] max-sm:text-[13px] font-bold tracking-wide">{t('guide.example')}</span></span>
                      <span className="text-sm font-bold">{ability?.label}{ability?.hint ? `: ${ability.hint}` : ''}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            {/* Advice only, never a block on publishing (owner, 2026-12-05, queue 303). */}
            <p className="font-bold m-0 rounded-input bg-butter border-std border-border px-3 py-2">{t('guide.tip.powerDistinct')}</p>
            <ul className="grid gap-1 pl-5 m-0 list-disc font-semibold">
              <li>{t('guide.tip.powerClear')}</li>
              <li>{t('guide.tip.powerName')}</li>
              <li>{t('guide.tip.powerSmall')}</li>
            </ul>
          </>
        )}

        <section className="bg-surface border-bold border-border rounded-panel p-5 grid gap-2" style={{ boxShadow: 'var(--shadow-sticker)' }}>
          <h3 className="font-heading font-bold text-2xl">{t('guide.allTipsTitle')}</h3>
          <ul className="grid gap-1.5 pl-5 m-0 list-disc text-lg font-semibold">
            {(['png', 'exact', 'words', 'kids', 'own'] as const).map((k) => <li key={k}>{t(`guide.rule.${k}`)}</li>)}
          </ul>
          <Link to="/blog/designing-a-theme-file" className={buttonClasses('secondary', 'justify-self-start hover-pop')}>{t('guide.howTo')}</Link>
        </section>
        </>}
      </section>
  );
}
