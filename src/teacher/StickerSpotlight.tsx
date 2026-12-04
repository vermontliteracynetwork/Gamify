import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { DeviceMobile, ImageSquare, Export, Square, VideoCamera, X } from '@phosphor-icons/react';
import { makePicture, makeVideo, saveFile, videoType, type Ratio } from './stickerShare';
import type { ComponentProps } from 'react';
import { StickerArt } from '../brand/Stickers';
import { t } from '../i18n';
import { useReducedMotion } from '../ui/useReducedMotion';

// A tapped sticker in the spotlight (teacher, 2026-12-04): only the sticker,
// big on screen; it spins clockwise on the vertical axis a few quick turns,
// then stomps down facing the viewer; a sparkle glow halo circles it like a
// piece about to be picked on the board games; its description bounces in
// letter by letter in Grow Year; a small close X sits in the far right
// corner of the screen, with a Share menu beside it (download a picture or a
// video, square or phone size; teacher, 2026-12-04). Behind it, a foggy see-through wash of the menu's cream.
type Sticker = ComponentProps<typeof StickerArt>['s'];

const SPIN = 1.05; // seconds of spinning before the stomp
const LAND = 1.45; // the stomp lands

export default function StickerSpotlight({ s, locked, onClose }: { s: Sticker; locked: boolean; onClose: () => void }) {
  const reduce = useReducedMotion();
  const close = useRef<HTMLButtonElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const canVideo = !!videoType();
  const make = async (kind: 'picture' | 'video', ratio: Ratio) => {
    const svg = art.current?.querySelector('svg');
    if (!svg || busy) return;
    setBusy(`${kind}-${ratio}`); setFailed(false);
    try { const r = await (kind === 'picture' ? makePicture : makeVideo)(svg, s.earn, ratio); saveFile(r.blob, r.file); setMenu(false); }
    catch { setFailed(true); }
    finally { setBusy(null); }
  };
  const options: { kind: 'picture' | 'video'; ratio: Ratio }[] = [
    { kind: 'picture', ratio: 'square' }, { kind: 'picture', ratio: 'phone' },
    ...(canVideo ? [{ kind: 'video' as const, ratio: 'square' as const }, { kind: 'video' as const, ratio: 'phone' as const }] : []),
  ];
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  const words = s.earn.split(' ');
  let n = 0;
  const sparkles = Array.from({ length: 10 }, (_, i) => i);

  return createPortal(
    <motion.div role="dialog" aria-modal="true" aria-label={s.earn}
      className="fixed inset-0 z-[200] grid place-items-center p-4"
      style={{ background: 'color-mix(in srgb, var(--color-surface) 70%, transparent)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}
      onClick={onClose}>
      {/* Share and close sit in the far top right of the screen, away from the sticker. */}
      <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-10 flex items-start gap-2" onClick={(e) => e.stopPropagation()}>
        {!locked && (
          <div className="relative">
            <button type="button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-haspopup="menu" aria-label={t('ach.share')} data-tip={menu ? undefined : t('ach.share')}
              className="w-11 h-11 rounded-full bg-white border-std border-border grid place-items-center hover-pop shadow-[0_0.15rem_0_var(--color-border)]">
              <Export weight="bold" size={20} />
            </button>
            {menu && (
              <motion.div role="menu" aria-label={t('ach.share')} initial={{ opacity: 0, y: -6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 30 }}
                className="absolute right-0 top-[calc(100%+0.5rem)] w-[min(17rem,calc(100vw-1.5rem))] rounded-[1.25rem] bg-surface border-std border-border p-2 grid gap-1 shadow-[0_0.25rem_0_var(--color-border)] origin-top-right">
                {options.map((o) => {
                  const id = `${o.kind}-${o.ratio}`;
                  return (
                    <button key={id} type="button" role="menuitem" disabled={!!busy} onClick={() => void make(o.kind, o.ratio)}
                      className="min-h-11 px-3 rounded-pill flex items-center gap-2.5 font-bold text-left hover:bg-surface-2 disabled:opacity-60 disabled:cursor-wait">
                      {o.kind === 'picture' ? <ImageSquare weight="bold" size={20} /> : <VideoCamera weight="bold" size={20} />}
                      <span className="flex-1">{busy === id ? t(o.kind === 'video' ? 'ach.makingVideo' : 'ach.making') : t(o.kind === 'picture' ? 'ach.picture' : 'ach.video')}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted">{o.ratio === 'square' ? <Square weight="bold" size={14} /> : <DeviceMobile weight="bold" size={14} />}{t(o.ratio === 'square' ? 'ach.square' : 'ach.phone')}</span>
                    </button>
                  );
                })}
                {failed && <p role="alert" className="m-0 px-3 py-1 text-sm font-bold">{t('ach.shareFailed')}</p>}
              </motion.div>
            )}
          </div>
        )}
        <button ref={close} type="button" onClick={onClose} aria-label={t('ach.close')} data-tip={t('ach.close')}
          className="w-11 h-11 rounded-full bg-white border-std border-border grid place-items-center hover-pop shadow-[0_0.15rem_0_var(--color-border)]">
          <X weight="bold" size={20} />
        </button>
      </div>
      <div className="relative grid justify-items-center gap-6 w-[min(92vw,34rem)]" onClick={(e) => e.stopPropagation()}>

        <div className="relative grid place-items-center w-[min(70vw,52vh,22rem)] aspect-square" style={{ perspective: '60rem' }}>
          {/* The glow and the circling sparkles arrive with the stomp. */}
          <motion.div aria-hidden="true" className="absolute inset-[-14%] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,226,92,0.75) 0%, rgba(255,226,92,0.35) 42%, rgba(255,226,92,0) 70%)' }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={reduce ? { opacity: 1, scale: 1 } : { opacity: [0, 1, 0.75, 1], scale: [0.6, 1.08, 0.98, 1.04] }}
            transition={reduce ? { duration: 0.2 } : { delay: LAND - 0.1, duration: 2.4, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} />
          <motion.div aria-hidden="true" className="absolute inset-[-10%]"
            initial={{ opacity: 0, rotate: 0 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, rotate: 360 }}
            transition={reduce ? { duration: 0.2 } : { opacity: { delay: LAND, duration: 0.3 }, rotate: { delay: LAND, duration: 6, repeat: Infinity, ease: 'linear' } }}>
            {sparkles.map((i) => {
              const a = (i / sparkles.length) * Math.PI * 2;
              const big = i % 2 === 0;
              return (
                <motion.span key={i} className="absolute block" style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%`, width: big ? '1.6rem' : '1rem', height: big ? '1.6rem' : '1rem', translate: '-50% -50%' }}
                  animate={reduce ? undefined : { scale: [0.6, 1.2, 0.6] }} transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.11 }}>
                  <svg viewBox="0 0 20 20" width="100%" height="100%"><path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0 Z" fill={big ? '#ffd23f' : '#ffffff'} stroke="#1d1a33" strokeWidth="1.2" /></svg>
                </motion.span>
              );
            })}
          </motion.div>

          <motion.div ref={art} className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}
            initial={reduce ? { opacity: 0 } : { rotateY: 0, scale: 0.35, y: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { rotateY: [0, 1080, 1080, 1080, 1080], scale: [0.35, 0.9, 1.22, 0.9, 1], y: [0, 0, -36, 10, 0], opacity: [0, 1, 1, 1, 1] }}
            transition={reduce ? { duration: 0.2 } : { duration: LAND, times: [0, SPIN / LAND, (SPIN + 0.14) / LAND, (SPIN + 0.3) / LAND, 1], ease: ['easeIn', 'easeOut', 'easeIn', 'easeOut'] }}>
            <StickerArt s={s} size="100%" locked={locked} />
          </motion.div>
          {/* The stomp's dust puff. */}
          {!reduce && (
            <motion.span aria-hidden="true" className="absolute left-1/2 bottom-[-4%] h-4 w-3/4 -translate-x-1/2 rounded-full bg-[rgba(29,26,51,0.18)]"
              initial={{ opacity: 0, scaleX: 0.3 }} animate={{ opacity: [0, 0.9, 0], scaleX: [0.3, 1.2, 1.5] }} transition={{ delay: SPIN + 0.26, duration: 0.5 }} />
          )}
        </div>

        <p style={{ fontFamily: "var(--font-display)" }} className="m-0 text-[clamp(1.6rem,5vw,2.6rem)] leading-tight text-center text-text flex flex-wrap justify-center gap-x-[0.35em]" aria-hidden="true">
          {words.map((w, wi) => (
            <span key={wi} className="inline-flex whitespace-nowrap">
              {[...w].map((ch, ci) => {
                const k = n++;
                return (
                  <motion.span key={ci} className="inline-block"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: -60, scale: 0.4 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={reduce ? { delay: 0.1, duration: 0.2 } : { delay: LAND + 0.1 + k * 0.045, type: 'spring', stiffness: 520, damping: 13 }}>
                    {ch}
                  </motion.span>
                );
              })}
            </span>
          ))}
        </p>
        <span className="sr-only">{s.earn}</span>
      </div>
    </motion.div>,
    document.body,
  );
}
