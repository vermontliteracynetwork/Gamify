import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarCheck, PaintBrush, Play } from '@phosphor-icons/react';
import { useEffect } from 'react';
import { useTeacher } from '../auth/session';
import { ThemeGuideSection } from './ThemeGuide';
import { GameCover } from '../games/covers';
import { MODE_BRIGHT, MODE_COLORS, MODE_ICONS, ModeBadge, shownModes } from '../games/ModeBadge';
import { GAMES } from '../games/registry';
import type { GameManifest } from '../games/types';
import { t } from '../i18n';
import { buttonClasses } from '../ui/kit';
import Title from '../ui/Title';
import { guidePowerUps, HOW_TO_PLAY, SHARED_RULES, SHOTS, type GuideWay } from './howToPlay';
import PublicFooter from './PublicFooter';
import { BlogCard, BlogCrumb, GameHeader, Steps } from './BlogCard';
import { gameIdFromSlug, gameSlug } from '../games/slug';

// How to Play articles in the Blog (teacher, 2026-10-31): every listed game,
// with screenshots of the real game and every feature, piece and rule.
// One main guide for each game (owner, 2026-12-05): every listed game has one;
// a game without play notes yet still shows how to design its theme.
export const howToGames = (): GameManifest[] => GAMES;

export function HowToPlayCard({ game }: { game: GameManifest }) {
  return <BlogCard to={`/blog/how-to-play/${gameSlug(game.id)}`} header={<GameHeader gameId={game.id} />} title={t('howto.cardTitle', { game: game.name })} sub={game.description}
    meta={<span className="inline-flex items-center gap-1 text-xs font-bold text-muted"><BookOpen weight="bold" size={16} aria-hidden="true" />{t('howto.tag')}</span>} />;
}

// One way to play: its round icon in the mode's colors, its name and what it looks like.
function WayRow({ way, what }: { way: GuideWay; what: string }) {
  const Icon = way === 'homework' ? CalendarCheck : MODE_ICONS[way];
  const bright = way === 'homework' ? '#f055a5' : MODE_BRIGHT[way];
  const pale = way === 'homework' ? '#ffd6e8' : MODE_COLORS[way];
  return (
    <li className="grid grid-cols-[2.75rem_1fr] gap-3 items-start rounded-input border-std border-border p-3 sm:p-4" style={{ background: pale }}>
      <span className="w-11 h-11 rounded-full border-std border-border grid place-items-center text-white" style={{ background: bright }}><Icon weight="fill" size={22} aria-hidden="true" /></span>
      <span className="grid gap-0.5"><span className="font-heading font-bold text-lg">{way === 'homework' ? t('howto.way.homework') : t(`mode.${way}`)}</span><span className="font-semibold leading-relaxed">{what}</span></span>
    </li>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="font-heading font-bold text-2xl sm:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export default function HowToPlayPage() {
  const teacher = useTeacher();
  const gameId = gameIdFromSlug(useParams().gameId);
  const game = howToGames().find((g) => g.id === gameId);
  const h = HOW_TO_PLAY.find((x) => x.gameId === gameId);
  const { hash } = useLocation();
  // Opened at a part (#design from the Theme Builder): go straight to it.
  useEffect(() => { if (!hash) return; const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 80); return () => clearTimeout(id); }, [hash, gameId]);
  if (!game) return <main className="max-w-6xl mx-auto px-4 sm:px-6 p-6"><Link to="/blog?tag=howto" className={buttonClasses('secondary')}>{t('howto.all')}</Link></main>;
  const list = 'grid gap-2 pl-6 m-0 font-semibold text-lg leading-relaxed';
  const powers = h ? guidePowerUps(game) : [];
  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <article className="max-w-[47.5rem] mx-auto grid gap-6">
          <div className="grid gap-4">
            <BlogCrumb topic="howto" />
            <h1 className="title-bubble"><Title text={t('howto.cardTitle', { game: game.name })} /></h1>
            {h && <p className="text-xl font-semibold leading-snug">{h.goal}</p>}
            <div className="flex flex-wrap gap-2">{shownModes(game.modes).map((m) => <ModeBadge key={m} mode={m} withHint />)}</div>
          </div>
          <GameCover gameId={game.id} className="aspect-[16/9] w-full rounded-panel border-bold border-border" />
          <div className="flex flex-wrap gap-3">
            {teacher && <Link to={`/games/${gameSlug(game.id)}`} className={buttonClasses('go', 'min-h-12 px-6')}><Play weight="fill" size={18} />{t('tgames.play')}</Link>}
            <a href="#design" className={buttonClasses('secondary', 'hover-pop min-h-12')}><PaintBrush weight="bold" size={18} />{t('howto.themeGuide')}</a>
          </div>

          {h && <>
          <div className="grid sm:grid-cols-2 gap-4">
            {(h.shots ?? SHOTS).map((s) => (
              // An odd last shot spans the row, so the gallery never leaves a hole.
              <figure key={s} className="m-0 grid gap-1.5 content-start sm:[&:last-child:nth-child(odd)]:col-span-2">
                <img src={`/help/${game.id}-${s}.png`} onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none'; }} alt={t(`howto.shot.${s}`, { game: game.name })} loading="lazy"
                  className="w-full aspect-[16/10] object-cover object-top rounded-input border-bold border-border bg-surface" />
                <figcaption className="text-sm font-bold">{t(`howto.shot.${s}`, { game: game.name })}</figcaption>
              </figure>
            ))}
          </div>

          <Section title={t('howto.ways')}><ul className="grid gap-3 list-none p-0 m-0">{h.ways.map((w) => <WayRow key={w.way} way={w.way} what={w.what} />)}</ul></Section>
          <Section title={t('howto.turn')}><Steps items={h.steps} /></Section>
          <Section title={t('howto.pieces')}>
            <dl className="grid gap-3 m-0">{h.pieces.map((p) => <div key={p.name} className="bg-surface border-std border-border rounded-input p-4"><dt className="font-heading font-bold text-lg">{p.name}</dt><dd className="m-0 font-semibold">{p.what}</dd></div>)}</dl>
          </Section>
          {powers.length > 0 && (
            <Section title={t('howto.powerUps')}>
              {h.powerNote && <p className="m-0 font-semibold text-lg leading-relaxed">{h.powerNote}</p>}
              <dl className="grid sm:grid-cols-2 gap-3 m-0">{powers.map((p) => <div key={p.name} className="bg-surface border-std border-border rounded-input p-4"><dt className="font-heading font-bold text-lg">{p.name}</dt><dd className="m-0 font-semibold">{p.what}</dd></div>)}</dl>
              <p className="m-0 text-sm font-bold text-muted">{t('howto.powerOff')}</p>
            </Section>
          )}
          <Section title={t('howto.rules')}><ul className={`${list} list-disc`}>{[...h.rules, ...SHARED_RULES].map((x) => <li key={x}>{x}</li>)}</ul></Section>
          <Section title={t('howto.settings')}><ul className={`${list} list-disc`}>{h.settings.map((x) => <li key={x}>{x}</li>)}</ul></Section>
          <section className="bg-mint border-bold border-border rounded-panel p-5 sm:p-6 grid gap-3" style={{ boxShadow: 'var(--shadow-sticker)' }}>
            <h2 className="font-heading font-bold text-2xl">{t('howto.tips')}</h2>
            <ul className={`${list} list-disc`}>{h.tips.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          </>}
        </article>
        <div className="mt-10 grid gap-6"><ThemeGuideSection game={game} /></div>
        {/* Signed-in teachers already have an account (Quality Reviewer, 2026-12-05). */}
        {!teacher && <div className="max-w-[47.5rem] mx-auto mt-8 flex flex-wrap gap-3">
          <Link to="/login?mode=signup" className={buttonClasses('primary', 'hover-pop', 'lg')}>{t('ways.start')}<ArrowRight weight="bold" size={20} /></Link>
        </div>}
      </main>
      <PublicFooter />
    </>
  );
}
