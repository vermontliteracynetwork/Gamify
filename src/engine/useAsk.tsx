import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { data, newId } from '../data';
import type { MultipleChoiceQuestion, QuestionLogEntry } from '../data/types';
import type { PlayMode } from '../games/types';
import { t } from '../i18n';
import { useSettings } from '../settings/SettingsContext';
import { makeDeck, reviewKeys, type PoolSet } from './picker';
import QuestionScreen, { type AnswerResult } from './QuestionScreen';
import { TurnCard } from './ShareQuestion';
import type { TurnPlayer } from './turns';
import Title from '../ui/Title';
import DialogFocus from '../ui/DialogFocus';
import { liveAnswered, liveAsked } from '../live/session';
import { homeworkAnswered } from './homework';

// `turn`: the player whose turn it is on a shared device; their icon-only
// turn card comes first (teacher, 2026-11-01), then the question.
// The question header then shows that player's piece and name, the same way
// as the Share question (one question screen, owner 2026-11-23); `piece` is the
// piece as the game draws it (Four in a Row's disc).
export interface AskOptions { count?: number; player?: string; turn?: { player: TurnPlayer; avatar?: string; piece?: ReactNode } }

interface Active {
  question: MultipleChoiceQuestion;
  setId?: string;
  n: number;
  total: number;
  player?: string;
  turn?: AskOptions['turn'];
  resolve: (completed: boolean) => void;
}

// Fast wrong taps in a row mean guessing: 4 misses, each under 3 seconds,
// all within 90 seconds (question engine section 3).
export function isGuessing(history: { at: number; ms: number; right: boolean }[]): boolean {
  const last = history.slice(-4);
  return last.length === 4 && last.every((h) => !h.right && h.ms < 3000) && last[3].at - last[0].at <= 90_000;
}

// The one hook games use to ask questions. A game calls `await ask()` (or
// ask({ count: 3 }) for a 3-question break) and renders `element` once. The
// promise resolves true after the right answers, false if the student left.
export function useAsk({ gameId, mode, pool, classroomId, studentId }: {
  gameId: string; mode: PlayMode; pool: PoolSet[]; classroomId?: string; studentId?: string;
}) {
  const [active, setActive] = useState<Active | null>(null);
  const [breathing, setBreathing] = useState(false);
  // Whether this question's turn card has been tapped away.
  const [turnShown, setTurnShown] = useState(false);
  const [missed, setMissed] = useState<MultipleChoiceQuestion[]>([]);
  const [stats, setStats] = useState({ asked: 0, right: 0, firstTry: 0 });
  const history = useRef<{ at: number; ms: number; right: boolean }[]>([]);
  const lastId = useRef<string>();
  const missedThis = useRef(false);
  // How the last question was won: on the first try, or after a miss.
  const lastRight = useRef<'first' | 'retry' | null>(null);

  // A signed-in student's missed questions from earlier days come back for review.
  const [review, setReview] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!studentId) return;
    void data.listQuestionLog({ studentId }).then((log) => setReview(reviewKeys(log)));
  }, [studentId]);
  const deck = useMemo(() => makeDeck(pool, Math.random, review), [pool, review]);
  const next = useCallback((avoid?: string) => {
    const drawn = deck.next(avoid);
    lastId.current = drawn.question.id;
    missedThis.current = false;
    return drawn;
  }, [deck]);

  const ask = useCallback((opts: AskOptions = {}) => new Promise<boolean>((resolve) => {
    const drawn = next(lastId.current);
    liveAsked(drawn.question.id);
    setTurnShown(false);
    setActive({ question: drawn.question, setId: drawn.setId, n: 1, total: Math.max(1, opts.count ?? 1), player: opts.player, turn: opts.turn, resolve });
  }), [next]);

  function log(a: Active, r: AnswerResult | null, outcome: QuestionLogEntry['outcome']) {
    void data.logQuestion({
      id: newId('log'), at: new Date().toISOString(), classroomId, studentId, teamName: a.player, gameId, mode, setId: a.setId,
      prompt: a.question.prompt, answer: a.question.choices[a.question.correctIndex], tries: r ? r.tries : [], ms: r?.ms ?? 0, outcome,
    });
  }

  function onAnswer(r: AnswerResult) {
    if (!active) return;
    log(active, r, r.right ? 'right' : 'skipped');
    // The first answer tapped, so the teacher sees who picked what.
    liveAnswered(r.right, { q: active.question.id, pick: r.tries[0] ?? r.tapped });
    history.current.push({ at: Date.now(), ms: r.ms, right: r.right });
    homeworkAnswered(r.right);
    setStats((s) => ({ asked: s.asked + 1, right: s.right + (r.right ? 1 : 0), firstTry: s.firstTry + (r.right && !missedThis.current ? 1 : 0) }));

    if (r.right) {
      lastRight.current = missedThis.current ? 'retry' : 'first';
      if (active.n >= active.total) { active.resolve(true); setActive(null); return; }
      const drawn = next(active.question.id);
      liveAsked(drawn.question.id);
      setActive({ ...active, question: drawn.question, setId: drawn.setId, n: active.n + 1 });
      return;
    }
    // A miss never costs anything: note it for Review at the end, then a new question.
    missedThis.current = true;
    setMissed((m) => (m.some((x) => x.id === active.question.id) ? m : [...m, active.question]));
    if (isGuessing(history.current)) { history.current = []; setBreathing(true); }
    const drawn = next(active.question.id);
    liveAsked(drawn.question.id);
    setActive({ ...active, question: drawn.question, setId: drawn.setId });
  }

  function onClose() {
    if (!active) return;
    log(active, null, 'left');
    active.resolve(false);
    setActive(null);
  }
  // The teacher's clock ran out (2026-10-31): close any open question
  // quietly (not logged as leaving) so the game can show its ending.
  const activeRef = useRef<Active | null>(null);
  activeRef.current = active;
  const cancel = useCallback(() => { const a = activeRef.current; if (!a) return; a.resolve(false); setActive(null); setBreathing(false); }, []);

  const element: ReactNode = breathing ? <BreathBreak onDone={() => setBreathing(false)} /> : active ? (
    active.turn && active.n === 1 && !turnShown ? <TurnCard player={active.turn.player} avatar={active.turn.avatar} piece={active.turn.piece} onStart={() => setTurnShown(true)} /> :
    <QuestionScreen
      question={active.question}
      progress={{ n: active.n, total: active.total }}
      who={active.turn ? { name: active.turn.player.name, piece: active.turn.piece, avatar: active.turn.avatar, colorIndex: active.turn.player.colorIndex } : active.player ? { name: active.player } : undefined}
      onAnswer={onAnswer}
      onClose={onClose}
    />
  ) : null;

  return { ask, cancel, element, missed, stats, lastRight, asking: active !== null };
}

function BreathBreak({ onDone }: { onDone: () => void }) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45" role="dialog" aria-modal="true" aria-label={t('q.breathTitle')}>
      <DialogFocus />
      <div className="w-full max-w-md bg-surface border-bold border-border rounded-panel p-6 grid gap-4 justify-items-center text-center" style={{ boxShadow: 'var(--shadow-sticker-lg)' }}>
        <h2 className="font-display text-3xl font-bold"><Title text={t('q.breathTitle')} /></h2>
        <motion.div
          className="w-32 h-32 rounded-full bg-quiz-blue border-bold border-border"
          animate={still ? undefined : { scale: [0.7, 1.1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        />
        <p className="font-bold">{t('q.breathBody')}</p>
        <button type="button" onClick={onDone} className="min-h-12 px-6 rounded-pill border-std border-border bg-accent font-bold">{t('q.breathDone')}</button>
      </div>
    </div>
  );
}
