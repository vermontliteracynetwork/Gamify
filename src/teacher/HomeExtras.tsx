import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CaretLeft, CaretRight, LockSimple, Rocket, UsersThree } from '@phosphor-icons/react';
import type { QuestionLogEntry } from '../data/types';
import { GameCover } from '../games/covers';
import { GAMES } from '../games/registry';
import { GameScene, showcaseThemes } from '../games/scenes';
import { t } from '../i18n';
import { POSTS } from '../public/posts';
import { useMadeThemes } from '../theme/made';
import { UpgradeButton } from '../billing/Upgrade';
import { useReducedMotion } from '../ui/useReducedMotion';
import { gameSlug } from '../games/slug';

// Teacher Home as a dashboard (owner, 2026-11-30): "a blog card that cycles
// through blog articles to give inspiration. Show as header and preview text
// with cover image on top ... a single row card that shows the game covers
// each with a different applied theme to show highlighted themes (recently
// played, you may like, etc.) -- for free and plus plans ... a feature or two
// that only pro can see and have locked out but still visable with an easy
// button to upgrade to pro."
const card = 'bg-surface border-bold border-border rounded-panel shadow-[var(--shadow-sticker)]';

export function BlogCycler() {
  const reduce = useReducedMotion();
  const posts = POSTS;
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (reduce || held || posts.length < 2) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % posts.length), 7000);
    return () => window.clearInterval(id);
  }, [reduce, held, posts.length]);
  if (!posts.length) return null;
  const p = posts[i];
  const go = (d: number) => setI((x) => (x + d + posts.length) % posts.length);
  return (
    <section aria-labelledby="th-blog" className={`${card} overflow-hidden grid content-start`} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={p.slug} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -24 }} transition={{ duration: 0.28 }}>
          <Link to={`/blog/${p.slug}`} className="block no-underline text-text">
            <GameCover gameId={p.cover} className="aspect-[16/6] lg:aspect-[16/8] border-b-[2.5px] border-border" />
            <span className="grid gap-1 p-4">
              <span id="th-blog" className="font-heading font-bold text-lg leading-snug">{p.title}</span>
              <span className="text-sm font-semibold text-muted leading-snug line-clamp-3">{p.summary}</span>
            </span>
          </Link>
        </motion.div>
      </AnimatePresence>
      <div className="px-4 pb-3 flex items-center gap-2">
        <span className="text-xs font-bold text-muted flex-1">{t('home.blogCount', { n: i + 1, total: posts.length })}</span>
        <button type="button" onClick={() => go(-1)} aria-label={t('home.blogPrev')} data-tip={t('home.blogPrev')} className="w-9 h-9 rounded-full border-std border-border bg-white grid place-items-center"><CaretLeft weight="bold" size={16} /></button>
        <button type="button" onClick={() => go(1)} aria-label={t('home.blogNext')} data-tip={t('home.blogNext')} className="w-9 h-9 rounded-full border-std border-border bg-white grid place-items-center"><CaretRight weight="bold" size={16} /></button>
      </div>
    </section>
  );
}

// One row of game covers, each wearing a different theme: the games played
// lately first ("Recently played"), then the rest ("You may like"). A slider
// gallery (teacher, 2026-12-04: "recommended themes ... a slider kind of
// gallery ... a left and right arrow button inside the card shape ... 5
// recommended themes at a time instead of 6"). Fewer per page on small screens.
const perPage = (w: number) => (w >= 1280 ? 5 : w >= 640 ? 3 : 2);
export function ThemeRow({ log }: { log: QuestionLogEntry[] }) {
  const { themes: made } = useMadeThemes();
  const reduce = useReducedMotion();
  const [per, setPer] = useState(() => perPage(typeof window === 'undefined' ? 1280 : window.innerWidth));
  const [start, setStart] = useState(0);
  const [dir, setDir] = useState(1);
  useEffect(() => {
    const on = () => setPer(perPage(window.innerWidth));
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  const items = useMemo(() => {
    const recent = [...new Set([...log].sort((a, b) => b.at.localeCompare(a.at)).map((e) => e.gameId))];
    const order = [...recent, ...GAMES.map((g) => g.id).filter((id) => !recent.includes(id))].filter((id) => GAMES.some((g) => g.id === id));
    return order.map((id, k) => {
      const looks = showcaseThemes(id, made);
      // A designed theme when the game has one (not Classic), so each card shows something new.
      const look = looks.find((l) => l.kind !== 'classic') ?? looks[0];
      return { id, name: GAMES.find((g) => g.id === id)!.name, theme: look.theme, tag: recent.includes(id) ? 'recent' : look.kind !== 'classic' && k % 2 ? 'new' : 'like' };
    });
  }, [log, made]);
  const n = items.length;
  const many = n > per;
  const shown = many ? Array.from({ length: per }, (_, k) => items[(start + k) % n]) : items;
  const go = (d: number) => { setDir(d); setStart((x) => (x + d * per + n * per) % n); };
  const arrow = 'w-10 h-10 shrink-0 self-center rounded-full border-std border-border bg-white grid place-items-center hover-pop disabled:opacity-40';
  return (
    <section aria-labelledby="th-themes" className={`${card} p-4 grid gap-3 min-w-0`}>
      <div className="flex items-center gap-2"><h2 id="th-themes" className="font-heading font-bold text-lg m-0 flex-1">{t('home.themesTitle')}</h2><Link to="/teacher/themes" className="text-sm font-bold text-text">{t('home.themesAll')}</Link></div>
      <div className="flex items-stretch gap-2 min-w-0">
        {many && <button type="button" onClick={() => go(-1)} aria-label={t('home.themesPrev')} data-tip={t('home.themesPrev')} className={arrow}><CaretLeft weight="bold" size={18} /></button>}
        <div className="flex-1 min-w-0 overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.ul key={start} custom={dir}
              initial={reduce ? false : { opacity: 0, x: dir * 60 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: dir * -60 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="list-none m-0 p-0 grid gap-3" style={{ gridTemplateColumns: `repeat(${per}, minmax(0, 1fr))` }} aria-label={t('home.themesTitle')}>
              {shown.map((x) => (
                <li key={x.id} className="min-w-0">
                  <Link to={`/games/${gameSlug(x.id)}?theme=${encodeURIComponent(x.theme.id)}`} className="hover-pop block rounded-input border-std border-border overflow-hidden no-underline text-text bg-white">
                    <GameScene theme={x.theme} className="w-full" />
                    <span className="grid px-2.5 py-2 gap-0.5">
                      <b className="text-sm leading-tight break-words">{x.theme.name}</b>
                      <span className="text-xs font-semibold text-muted leading-snug break-words">{x.name}</span>
                      <span className="justify-self-start mt-0.5 px-2 min-h-5 inline-flex items-center rounded-pill bg-butter border-thin border-border text-[0.68rem] font-bold">{t(`home.tag.${x.tag}` as 'home.tag.recent')}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
        {many && <button type="button" onClick={() => go(1)} aria-label={t('home.themesNext')} data-tip={t('home.themesNext')} className={arrow}><CaretRight weight="bold" size={18} /></button>}
      </div>
    </section>
  );
}

// Pro features, shown but locked on Free and Plus, with one easy upgrade.
export function ProPeek() {
  const feats: [typeof Rocket, string, string][] = [
    [UsersThree, t('home.pro.each'), t('home.pro.eachHint')],
    [Rocket, t('home.pro.early'), t('home.pro.earlyHint')],
  ];
  return (
    <section aria-labelledby="th-pro" className={`${card} p-5 grid gap-3 content-start`} style={{ background: 'var(--blush)' }}>
      <h2 id="th-pro" className="font-heading font-bold text-lg m-0 flex items-center gap-2"><LockSimple weight="fill" size={18} aria-hidden="true" />{t('home.pro.title')}</h2>
      <ul className="list-none m-0 p-0 grid gap-3 sm:grid-cols-2">
        {feats.map(([I, name, hint]) => (
          <li key={name} className="rounded-input bg-white/80 border-std border-border p-3 flex items-center gap-3">
            <span className="w-10 h-10 rounded-full border-std border-border grid place-items-center bg-lemon shrink-0" aria-hidden="true"><I weight="bold" size={20} /></span>
            <span className="grid min-w-0"><b className="leading-tight">{name}</b><span className="text-sm font-semibold text-muted leading-snug">{hint}</span></span>
            <LockSimple weight="bold" size={18} className="ml-auto shrink-0" aria-label={t('home.pro.locked')} />
          </li>
        ))}
      </ul>
      <UpgradeButton suggest="pro" toPro label={t('home.pro.cta')} className="min-h-11 px-4 justify-self-start" />
    </section>
  );
}
