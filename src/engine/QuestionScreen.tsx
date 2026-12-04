import { useEffect, useMemo, useRef, useState } from 'react';
import type { MultipleChoiceQuestion } from '../data/types';
import { t } from '../i18n';
import { useSettings } from '../settings/SettingsContext';
import { buzz, speakQuestion, stopSpeaking } from './feedback';
import { ANSWER_SOUNDS, playClip } from './music';
import { shuffleChoices } from './questions';
import { LETTERS } from './questionCard';
import QuestionCard, { useAnswerMessage, type QuestionWho } from './QuestionCard';

export interface AnswerResult { tapped: string; tries: string[]; right: boolean; ms: number }

// The solo question (question engine section 3), on THE question card
// (QuestionCard): shuffled answers, one try, a short right moment, and after a
// miss a new question arrives without showing the answer. No countdown first
// (owner, 2026-12-04).
export default function QuestionScreen({ question, progress, who, onAnswer }: {
  question: MultipleChoiceQuestion;
  progress?: { n: number; total: number };
  // Whose question it is on a shared device (Four in a Row): their piece and name.
  // Solo games show no player icon (teacher, 2026-11-23).
  who?: QuestionWho;
  onAnswer: (r: AnswerResult) => void;
  // Kept for callers; the question card has no close button now (teacher, 2026-11-24).
  onClose?: () => void;
}) {
  const { settings } = useSettings();
  const q = useMemo(() => (settings.shuffleAnswers ? shuffleChoices(question) : question), [question, settings.shuffleAnswers]);
  const shownAt = useRef(Date.now());
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [sent, setSent] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrongTries, setWrongTries] = useState<number[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [said, sayDone] = useAnswerMessage(result, !!result && !result.right);

  useEffect(() => {
    shownAt.current = Date.now();
    setPicked(null);
    setWrongTries([]);
    setResult(null); setSent(false);
    // Little readers hear every question and its answers on their own.
    const say = settings.autoRead ? window.setTimeout(() => speakQuestion(q, settings), 350) : 0;
    return () => { window.clearTimeout(say); stopSpeaking(); };
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  function listen() {
    if (speaking) { stopSpeaking(); setSpeaking(false); return; }
    const text = `${q.prompt}. ${q.choices.map((c, i) => `${LETTERS[i]}: ${c}`).join('. ')}`;
    speakQuestion(q, settings);
    setSpeaking(true);
    window.setTimeout(() => setSpeaking(false), Math.min(15000, text.length * 90));
  }

  function choose(i: number) {
    if (picked !== null || wrongTries.includes(i)) return;
    const right = i === q.correctIndex;
    playClip(right ? ANSWER_SOUNDS.right : ANSWER_SOUNDS.wrong, settings);
    buzz(right ? 30 : [20, 60, 20], settings);
    const tries = [...wrongTries.map((k) => q.choices[k]), q.choices[i]];
    // Extra tries (a teacher accommodation): a miss with tries left greys
    // out that answer and lets the student pick again.
    if (!right && wrongTries.length + 1 < settings.triesPerQuestion) {
      setWrongTries((w) => [...w, i]);
      return;
    }
    setPicked(i);
    setResult({ tapped: q.choices[i], tries, right, ms: Date.now() - shownAt.current });
  }
  const goOn = () => { if (!result || sent) return; setSent(true); onAnswer(result); };

  const said1 = result ? t(result.right ? 'q.right' : 'q.miss') : '';
  const tryLine = picked === null && wrongTries.length ? `${t('q.tryAgain')} ${t('q.triesLeft', { count: settings.triesPerQuestion - wrongTries.length })}` : undefined;

  return (
    <QuestionCard
      q={q}
      who={who}
      extra={progress && progress.total > 1 && (
        <span className="px-3 min-h-8 inline-flex items-center rounded-pill bg-surface-2 border-std border-border font-bold text-sm shrink-0">
          {t('q.progress', progress)}
        </span>
      )}
      onListen={listen}
      speaking={speaking}
      look={(i) => {
        const isPicked = picked === i;
        return {
          right: isPicked && i === q.correctIndex,
          wrong: isPicked && i !== q.correctIndex,
          burst: isPicked && i === q.correctIndex,
          tried: wrongTries.includes(i),
          dim: picked !== null && !isPicked,
        };
      }}
      canTap={picked === null}
      onChoose={choose}
      tryLine={tryLine}
      status={tryLine ?? said1}
      message={result && !said ? { key: `said-${q.id}`, text: said1, gold: result.right, onTap: result.right ? undefined : sayDone } : null}
      onContinue={result && said && !sent ? goOn : undefined}
    />
  );
}
