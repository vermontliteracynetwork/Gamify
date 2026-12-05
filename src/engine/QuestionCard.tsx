import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, HandTap, SpeakerHigh, SpeakerSlash, X } from '@phosphor-icons/react';
import type { MultipleChoiceQuestion } from '../data/types';
import { t } from '../i18n';
import Gif from '../ui/Gif';
import DialogFocus from '../ui/DialogFocus';
import PopText from '../ui/PopText';
import { useSettings } from '../settings/SettingsContext';
import { GearButton, SettingsPanel } from '../settings/SettingsPanel';
import { pace, POP_IN } from './pace';
import TapOk from './TapOk';
import { TeamBadge } from './TeamBadge';
import { QuestionFrame, useQuestionGround } from './questionGround';
import { answerScale, BADGE_COLORS, LETTERS, qfpx, qpx, qStep, TILE_COLORS } from './questionCard';

// THE question screen (Universal views 10, approved 2026-11-25; owner
// 2026-11-23: "only one question screen is needed as we know it will be the
// same just with a different background"). The solo question screen
// (QuestionScreen, through useAsk) and the Share question (ShareQuestion) are
// thin rules around this one card: the same background, header, question
// block, tiles, message and Continue in every game.

// The player in the header: their piece as the game draws it (Four in a Row's
// disc, Board Game's piece), else their picture, else their team badge, then
// the name as plain text, no pill and no yellow shading (teacher, 2026-11-24).
export interface QuestionWho {
  name: string;
  piece?: ReactNode;
  avatar?: string;
  colorIndex?: number;
  sub?: ReactNode;
}

export interface TileLook { right?: boolean; wrong?: boolean; tried?: boolean; dim?: boolean; burst?: boolean }

// After an answer its message pops in, plays, then goes away, and only then
// Continue shows (owner, 2026-12-04, every game). A right answer's message
// leaves on its own after a short moment; a miss's waits for a tap on it
// ("pop up similar to you got it but only in black text and then disappear on
// click"). No countdown before any question (owner, 2026-12-04).
export function useAnswerMessage(answered: unknown, waitsForTap: boolean) {
  const { settings } = useSettings();
  const [said, setSaid] = useState(false);
  useEffect(() => {
    setSaid(false);
    if (!answered || waitsForTap) return;
    const id = window.setTimeout(() => setSaid(true), (settings.motion === 'still' ? 900 : 1600) * pace(settings));
    return () => window.clearTimeout(id);
  }, [answered, waitsForTap]); // eslint-disable-line react-hooks/exhaustive-deps
  return [said, () => setSaid(true)] as const;
}

export default function QuestionCard({ q, who, extra, note, onListen, speaking = false, look, canTap, onChoose, magnet, tryLine, status, message, thinking, onContinue }: {
  q: MultipleChoiceQuestion;
  who?: QuestionWho;
  // Beside the name: the question count, or which try this is.
  extra?: ReactNode;
  // A line under the header (the teacher's own turn).
  note?: ReactNode;
  onListen: () => void;
  speaking?: boolean;
  look: (i: number) => TileLook;
  canTap: boolean;
  onChoose: (i: number) => void;
  // A magnet power-up (Board Game, teacher 2026-10-31): a magnet flies in and sticks to the right answer.
  magnet?: string;
  // "Try again" when a teacher gave extra tries.
  tryLine?: string;
  // What happened, for screen readers.
  status: string;
  // The message after the answer, until it is said; a tap clears a miss's.
  message: { key: string; text: string; gold: boolean; onTap?: () => void } | null;
  // The computer thinking on its turn.
  thinking?: string;
  // Set once the message is said: Continue shows.
  onContinue?: () => void;
}) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  // The theme designer's question background, a solid color or a simple
  // pattern, never the game (owner, 2026-12-04). Off a themed page a soft dim.
  const ground = useQuestionGround();
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Every tile keeps one size (teacher, 2026-11-24); long answers step their text down together.
  const ansK = answerScale(q.choices);
  const iconBox = { width: qpx('--q-btn'), height: qpx('--q-btn') };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-3 ${ground ? '' : 'bg-[rgba(29,26,51,0.28)]'}`} style={ground?.style} role="dialog" aria-modal="true" aria-label={q.prompt}>
      <DialogFocus />
      <QuestionFrame src={ground?.frame} />
      <motion.div
        key={q.id}
        initial={still ? false : { scale: 0.92, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={POP_IN}
        className="q-card relative max-w-full max-h-full overflow-y-auto bg-white border-heavy border-border flex flex-col"
        style={{ width: qpx('--q-w'), padding: qpx('--q-pad'), gap: qpx('--q-gap-y'), borderRadius: qpx('--q-radius'), boxShadow: '0 6px 0 var(--ink)' }}
      >
        <div className="flex flex-wrap items-center" style={{ gap: qpx('--q-gap') }}>
          <span className="flex-1 min-w-[9rem] flex items-center gap-3" data-testid="q-who">
            {who && (who.piece
              ? <span className="q-piece shrink-0 grid place-items-center [&>*]:!w-full [&>*]:!h-full" style={iconBox} aria-hidden="true">{who.piece}</span>
              : who.avatar
                ? <img src={who.avatar} alt="" className="q-piece object-contain shrink-0 drop-shadow-[0_3px_0_rgba(0,0,0,0.2)]" style={iconBox} />
                : who.colorIndex !== undefined && <span className="q-piece shrink-0 grid place-items-center [&>*]:!w-full [&>*]:!h-full" style={iconBox}><TeamBadge colorIndex={who.colorIndex} size={40} /></span>)}
            {who && (
              <span className="grid min-w-0">
                <b className="font-heading leading-tight line-clamp-2 [word-break:keep-all] [overflow-wrap:normal]" style={{ fontSize: qfpx('--q-name') }}>{t('q.turn', { name: who.name })}</b>
                {who.sub}
              </span>
            )}
            {extra}
          </span>
          {/* Only Settings and Listen on a question; accessibility lives inside Settings (teacher, 2026-11-24). */}
          <GearButton small onClick={() => setSettingsOpen(true)} />
          {settings.tools.listen && (
            <button type="button" onClick={onListen} className="shrink-0 px-[1em] rounded-pill border-std border-border bg-blue-crystal font-bold inline-flex items-center gap-1.5 active:scale-95"
              style={{ minHeight: `max(2.75rem, ${qpx('--q-btn')})`, fontSize: `max(1rem, ${qfpx('--q-btn-fs')})`, boxShadow: '0 3px 0 var(--ink)' }}>
              {speaking ? <SpeakerSlash weight="bold" size="1.15em" /> : <SpeakerHigh weight="bold" size="1.15em" />}
              {speaking ? t('q.stop') : t('q.listen')}
            </button>
          )}
        </div>

        {note}

        {/* A fixed block for the question, its text left aligned (Universal views 10). */}
        <div className={`shrink-0 flex ${q.imageUrl ? 'flex-col justify-center items-start gap-2' : 'items-center'} min-h-0 overflow-y-auto`} style={{ height: qpx('--q-block') }}>
          {q.imageUrl && <figure className="m-0 min-h-0 h-[55%] shrink-0 flex flex-col items-start"><Gif src={q.imageUrl} still={q.imageStill} alt={q.imageAlt ?? ''} className="min-h-0 flex-1 w-auto max-w-full object-contain rounded-input border-std border-border-soft" />{q.imageCredit && <figcaption className="text-[10px] font-semibold text-muted">{q.imageCredit}</figcaption>}</figure>}
          <h2 className="q-prompt font-body font-bold leading-snug text-left text-pretty" style={{ fontSize: qfpx(qStep(q.prompt.length + (q.imageUrl ? 40 : 0))) }}>{q.prompt}</h2>
        </div>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(var(--q-cols), minmax(0, 1fr))', gap: qpx('--q-gap') }}>
          {q.choices.map((c, i) => {
            const l = look(i);
            const pulled = !!magnet && i === q.correctIndex;
            const live = canTap && !l.tried;
            const op = l.tried ? 0.35 : l.dim ? 0.4 : 1;
            return (
              <motion.button key={`${q.id}-${i}`} type="button" onClick={() => onChoose(i)} aria-disabled={!live} data-magnet={pulled ? 'true' : undefined}
                initial={still ? false : { scale: 0.85, opacity: 0 }}
                // The other answers fade once one is picked (in the animation, so motion's own opacity never hides it).
                animate={still ? { scale: 1, opacity: op } : l.wrong ? { x: [0, -8, 8, -5, 5, 0], scale: 1, opacity: op } : l.burst ? { scale: [1, 1.05, 1], opacity: op } : { scale: 1, opacity: op }}
                transition={l.wrong || l.burst ? { duration: 0.4 } : { type: 'spring', stiffness: 420, damping: 22, delay: 0.08 + i * 0.05 }}
                whileHover={live && !still ? { y: -3, transition: { duration: 0.18 } } : undefined}
                whileTap={live && !still ? { scale: 0.96, y: 2 } : undefined}
                className={`relative min-w-0 border-heavy border-border flex items-center font-bold text-left leading-tight ${live ? '' : 'cursor-default'}
                  ${l.right ? 'bg-mint' : TILE_COLORS[i]} ${l.tried ? 'line-through' : ''}`}
                // The right and wrong rings as outlines, so the tile's press shadow never hides them.
                style={{ outline: l.right ? '5px solid var(--color-success)' : l.wrong ? '5px solid var(--color-danger)' : pulled ? '5px solid var(--color-accent)' : undefined, height: qpx('--q-tile'), gap: qpx('--q-gap'), padding: `0 ${qpx('--q-gap')}`, borderRadius: qpx('--q-tile-r'), fontSize: qfpx('--q-tile-fs', ansK), boxShadow: '0 5px 0 var(--ink)' }}>
                <span className={`shrink-0 rounded-full border-heavy border-border flex items-center justify-center font-display ${l.right ? 'bg-kelly' : BADGE_COLORS[i]}`}
                  style={{ width: qpx('--q-badge'), height: qpx('--q-badge'), fontSize: qfpx('--q-badge-fs'), fontFamily: 'var(--font-display)', color: '#000' }}>
                  {l.right ? <Check weight="bold" size="0.8em" aria-label={t('q.rightMark')} /> : l.wrong || l.tried ? <X weight="bold" size="0.8em" aria-label={t('q.notThisMark')} /> : LETTERS[i]}
                </span>
                {q.choiceImages?.[i] && <img src={q.choiceImages[i]!} alt={q.choiceAlts?.[i] ?? ''} className="shrink-0 object-cover rounded-input border-std border-border bg-surface" style={{ width: qpx('--q-badge'), height: qpx('--q-badge') }} />}
                <span className="sr-only"> </span>
                <span className="min-w-0 line-clamp-2">{c}</span>
                {l.burst && !still && <Burst />}
                {pulled && (
                  <motion.img src={magnet} alt={t('cq.magnetHere')} className="absolute -top-7 -right-4 w-16 h-16 object-contain pointer-events-none drop-shadow-[0_3px_0_rgba(0,0,0,0.25)]"
                    initial={still ? false : { x: 240, y: -260, rotate: -60, opacity: 0, scale: 0.6 }} animate={{ x: 0, y: 0, rotate: [-60, 12, -6, 0], opacity: 1, scale: 1 }}
                    transition={{ duration: 0.9, delay: 0.5, ease: 'easeOut' }} />
                )}
              </motion.button>
            );
          })}
        </div>

        <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        <div className="min-h-[3.5rem] -mb-1 flex flex-col items-center justify-center gap-1">
          {/* The message stays for screen readers; on screen it pops, plays and goes away. */}
          <p className="sr-only" role="status" aria-live="polite">{status}</p>
          {tryLine && <p className="m-0 font-display text-xl font-bold text-center">{tryLine}</p>}
          {message?.onTap && <button type="button" className="sr-only" onClick={message.onTap}>{t('tap.goOn')}</button>}
          <AnimatePresence mode="wait">
            {thinking ? (
              <motion.p key="think" aria-hidden="true" className="m-0 font-display text-2xl font-bold text-center" exit={{ opacity: 0, transition: { duration: 0.15 } }}>{thinking}</motion.p>
            ) : message ? (
              <motion.p key={message.key} aria-hidden="true" onClick={message.onTap} className={`m-0 font-display text-3xl font-bold text-center ${message.onTap ? 'cursor-pointer' : ''}`}
                exit={still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.7, y: -10, transition: { duration: 0.25 } }}>
                <PopText text={message.text} gold={message.gold} />
                {/* A missed answer's message waits for a tap: a small bobbing hand
                    under it shows a pre-reader to tap (no words), and goes with it. */}
                {message.onTap && (
                  <motion.span aria-hidden="true" data-testid="tap-cue" className="mt-1 flex justify-center"
                    animate={still ? undefined : { y: [0, -6, 0], scale: [1, 0.92, 1] }} transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}>
                    <HandTap weight="fill" size="1.1em" />
                  </motion.span>
                )}
              </motion.p>
            ) : onContinue ? (
              <motion.span key="go" initial={still ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP_IN}>
                <TapOk onTap={onContinue} label={t('tap.goOn')} />
              </motion.span>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

// Stars and sparks burst out of the right answer (engagement audit, 2026-11-08).
const BURST_COLORS = ['#fabe37', '#f055a5', '#22b04a', '#4ba3e8', '#fffaf0'];
function Burst() {
  const bits = useMemo(() => Array.from({ length: 14 }, (_, k) => {
    const a = (k / 14) * Math.PI * 2 + Math.random() * 0.4;
    const d = 90 + Math.random() * 110;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7, r: Math.random() * 540 - 270, s: 0.6 + Math.random() * 0.8, c: BURST_COLORS[k % BURST_COLORS.length], star: k % 2 === 0 };
  }), []);
  return (
    <span className="absolute inset-0 pointer-events-none overflow-visible" aria-hidden="true">
      {bits.map((b, k) => (
        <motion.span key={k} className="absolute left-1/2 top-1/2" initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
          animate={{ x: b.x, y: b.y, scale: [0, b.s * 1.3, b.s], rotate: b.r, opacity: [1, 1, 1, 0] }} transition={{ duration: 1.4, ease: 'easeOut', delay: Math.random() * 0.08 }}>
          {b.star
            ? <svg width="36" height="36" viewBox="0 0 24 24" className="-translate-x-1/2 -translate-y-1/2"><path d="M12 1 L15 9 L23 9 L16.5 14 L19 22 L12 17 L5 22 L7.5 14 L1 9 L9 9 Z" fill={b.c} stroke="#241c3d" strokeWidth="1.5" strokeLinejoin="round" /></svg>
            : <span className="block w-3 h-3 rounded-full -translate-x-1/2 -translate-y-1/2 border-thin border-ink-night" style={{ background: b.c }} />}
        </motion.span>
      ))}
    </span>
  );
}
