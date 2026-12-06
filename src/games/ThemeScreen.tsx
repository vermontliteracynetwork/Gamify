import { fromActivity } from './fromActivity';
import { getSession } from '../student/session';
import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LockSimple, X } from '@phosphor-icons/react';
import { t } from '../i18n';
import { creditLine } from '../theme/credit';
import ThemePreview from '../theme/builder/ThemePreview';
import { GameScene } from './scenes';
import type { GameTheme } from '../theme/types';
import Title from '../ui/Title';
import DialogFocus from '../ui/DialogFocus';

// Its own screen in every game's start-up: big previews of each theme the
// game can wear. Locked themes show a lock only (no prices or buy words).
// Set when the theme step skipped forward, so Back from the setup skips back.
export const themeSkip = { back: false };

export default function ThemeScreen({ gameName, current, themes: all, playable, onChoose, onBack, onNext }: {
  gameName: string; current: GameTheme; themes: GameTheme[]; playable: (th: GameTheme) => boolean;
  onChoose: (id: string) => void; onBack: () => void; onNext: () => void;
}) {
  // Homework shows Pick a Theme only when the teacher gave theme choices
  // (owner, 2026-12-05), and then only those themes.
  const offered = getSession()?.homework ? getSession()?.themeIds ?? [] : [];
  const themes = offered.length > 1 ? all.filter((th) => offered.includes(th.id)) : all;
  // The theme picked in Create an Activity (?theme=) is already decided, so
  // this step is skipped (owner, 2026-11-30: "theme if given option").
  const given = (!!getSession()?.homework && offered.length <= 1) || (() => { try { const q = new URLSearchParams(window.location.search).get('theme'); return !!q && themes.some((th) => th.id === q); } catch { return false; } })();
  // Coming back from the setup steps goes on back to the start screen.
  // From an activity the theme is decided: straight on, every time.
  useLayoutEffect(() => { if (fromActivity()) { onNext(); return; } if (!given) return; if (themeSkip.back) { themeSkip.back = false; onBack(); } else { themeSkip.back = true; onNext(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [preview, setPreview] = useState<GameTheme | null>(null);
  // Every theme card fits on screen, as big as the space allows (teacher,
  // 2026-11-06: "you cant even see it all").
  const body = useRef<HTMLDivElement>(null);
  // Always at least three cards (owner, 2026-11-30): themes still to come show as blank cards.
  const blanks = Math.max(0, 3 - themes.length);
  const count = themes.length + blanks;
  const [fit, setFit] = useState({ cols: 1, w: 320 });
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    const GAP = 20, LABEL = 60, PAD = 0;
    const measure = () => {
      const W = el.clientWidth - 40, H = el.clientHeight - 32;
      let best = { cols: 1, w: 0 };
      for (let cols = 1; cols <= count; cols++) {
        const rows = Math.ceil(count / cols);
        const byW = (W - GAP * (cols - 1)) / cols;
        const byH = ((H - GAP * (rows - 1)) / rows - LABEL - PAD) * (4 / 3) + PAD;
        const w = Math.min(byW, byH, 560);
        if (w > best.w) best = { cols, w };
      }
      setFit({ cols: best.cols, w: Math.max(160, Math.floor(best.w)) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [count]);
  if (given) return null;
  return (
    <div className="grid">
      <section className="menu-panel max-w-6xl w-full mx-auto flex flex-col overflow-hidden" style={{ height: 'calc(100dvh - 6.5rem)' }}>
        <h2 className="title-bubble text-2xl sm:text-3xl leading-none px-5 pt-1 pb-2 min-h-11 flex items-center pr-40 max-sm:pt-[3.5rem] max-sm:pr-5"><Title text={t('themeScreen.title')} /></h2>
        <div role="radiogroup" aria-label={t('theme.pick')} ref={body} className="px-5 py-4 grid gap-5 overflow-hidden min-h-0 flex-1 content-center justify-center" style={{ gridTemplateColumns: `repeat(${fit.cols}, ${fit.w}px)` }}>
          {themes.map((th) => {
            const open = playable(th);
            const on = current.id === th.id;
            return (
              // A choice board card, the same as the game version picker
              // (PictureChoice; owner 2026-11-26): the theme fills a picture
              // band, then its name and one line; a green check when picked.
              <button key={th.id} type="button" role="radio" aria-checked={on} aria-label={open ? th.name : t('theme.locked', { name: th.name })}
                onClick={() => (open ? onChoose(th.id) : setPreview(th))}
                className={`group relative rounded-panel border-bold border-border overflow-hidden text-left grid bg-white motion-safe:transition-transform motion-safe:hover:-translate-y-1 ${on ? 'ring-4 ring-border ring-offset-4 ring-offset-paper' : 'opacity-90 hover:opacity-100'}`}
                style={{ boxShadow: on ? '0 6px 0 var(--ink)' : '0 3px 0 rgba(0,0,0,0.85)' }}>
                <span className={`block border-b-[2.5px] border-border overflow-hidden [&>div]:rounded-none [&>div]:border-0 [&>div]:transition-transform [&>div]:duration-300 motion-safe:group-hover:[&>div]:scale-[1.03] ${open ? '' : 'grayscale opacity-70'}`} aria-hidden="true"><GameScene theme={th} className="w-full" /></span>
                <span className="px-3 py-2 grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-0.5">
                  <span className="col-start-1 font-display text-xl font-bold leading-tight flex items-center gap-1.5">{!open && <LockSimple weight="fill" size={16} aria-hidden="true" />}{th.name}</span>
                  {/* No tag on Gamify's own themes (owner, 2026-12-04); a teacher's theme names its maker. */}
                  {th.designedBy && <span className={on ? 'col-start-1 font-semibold text-sm text-muted leading-snug' : 'sr-only'}>{t('themeScreen.by', { name: creditLine(th) })}</span>}
                  {on && <span className="col-start-2 row-start-1 row-span-2 shrink-0 w-9 h-9 rounded-full bg-kelly border-std border-border flex items-center justify-center motion-safe:animate-[pop_0.3s_ease-out]" aria-hidden="true"><Check weight="bold" size={18} /></span>}
                </span>
              </button>
            );
          })}
          {Array.from({ length: blanks }, (_, i) => (
            <div key={`blank-${i}`} aria-hidden="true" className="rounded-panel border-[3px] border-dashed border-border-soft bg-white/50 grid">
              <span className="block aspect-[4/3] border-b-[2.5px] border-dashed border-border-soft" />
              <span className="px-3 py-2 font-display text-xl font-bold text-faint">{t('themeScreen.soon')}</span>
            </div>
          ))}
        </div>
        <div className="px-5 pt-2 pb-3 flex justify-center items-center gap-5">
          <button type="button" onClick={onBack} className="min-h-12 px-6 rounded-pill border-[3px] border-border bg-white font-bold text-lg inline-flex items-center gap-2 shadow-[0_4px_0_var(--ink)]"><ArrowLeft weight="bold" size={20} />{t('setup.back')}</button>
          <button type="button" onClick={onNext} className="min-h-[3.25rem] px-8 rounded-pill border-[3px] border-border bg-accent font-display text-xl font-bold inline-flex items-center gap-2 motion-safe:hover:scale-105 motion-safe:transition-transform" style={{ boxShadow: '0 5px 0 var(--ink)' }}>{t('setup.next')}<ArrowRight weight="bold" size={20} /></button>
        </div>
      </section>
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45" role="dialog" aria-modal="true" aria-label={t('theme.preview', { name: preview.name })}>
          <DialogFocus onClose={() => setPreview(null)} />
          <div className="bg-surface border-bold border-border rounded-panel p-4 grid gap-3 w-full max-w-md" style={{ boxShadow: 'var(--shadow-sticker-lg)' }}>
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl font-bold flex items-center gap-2"><LockSimple weight="fill" size={22} aria-hidden="true" />{preview.name}</span>
              <button type="button" onClick={() => setPreview(null)} aria-label={t('theme.close')} className="w-11 h-11 rounded-full border-std border-border bg-white flex items-center justify-center"><X weight="bold" size={20} /></button>
            </div>
            <ThemePreview theme={preview} gameName={gameName} />
          </div>
        </div>
      )}
    </div>
  );
}
