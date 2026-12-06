import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ANSWER_SOUNDS, playClip, TURN_TAP_SOUND } from './music';
import { cpuThink, pace, POP_IN } from './pace';
import { motion } from 'motion/react';
import type { MultipleChoiceQuestion } from '../data/types';
import { t } from '../i18n';
import { useSettings } from '../settings/SettingsContext';
import { speakQuestion } from './feedback';
import { setAnswerer } from './answerer';
import { shuffleChoices } from './questions';
import { TeamBadge } from './TeamBadge';
import { CPU_ACCURACY, type CpuLevel, type TurnPlayer } from './turns';
import DialogFocus from '../ui/DialogFocus';
import { mirrorSend } from '../live/mirror';
import QuestionCard, { useAnswerMessage } from './QuestionCard';

// How many turns each team has had, to rotate who answers.
const ANSWERED = new Map<string, number>();

// The Share-mode question: big enough to read from the back of the room.
// The team taps its answer (multiple choice, like the Independent Work
// Dashboard; teacher, 2026-10-24) and it checks itself: one tap a turn, and
// a miss shows the right answer. On the computer's turn it "answers" by its
// level; it never answers for students.
type ShareQuestionProps = {
  question: MultipleChoiceQuestion; player: TurnPlayer; cpuLevel: CpuLevel; onResult: (right: boolean) => void;
  // Which try this is, when a game gives more than one (Game Show: 3).
  chance?: { n: number; total: number };
  // A magnet power-up (Board Game, teacher 2026-10-31): a magnet flies in and sticks to the right answer.
  magnet?: string;
  // The player's own piece picture for the turn card and the question header.
  avatar?: string;
  // The player's piece as the game draws it (Board Game), for the turn card
  // and the question header, so every game shows the player the same way.
  piece?: ReactNode;
  // A game's own right and wrong answer sounds (Game Show, teacher 2026-11-01).
  sounds?: { right: string; wrong: string };
  // False when the game already showed the turn card before the move (Game Show).
  turnCard?: boolean;
};

// Every answer starts a fresh card (reviewer, 2026-12-06: after a miss in Lunch
// Rush and Road Hop the next team's card opened already answered, with no
// Continue, because the same card was reused). A new team, question, try or
// answered turn always gets a clean card, in every Share game.
export default function ShareQuestion(props: ShareQuestionProps) {
  const [turn, setTurn] = useState(0);
  const onResult = (right: boolean) => { setTurn((n) => n + 1); props.onResult(right); };
  const key = `${props.player.id}|${props.question.id}|${props.chance?.n ?? 0}|${turn}`;
  return <ShareQuestionCard key={key} {...props} onResult={onResult} />;
}

function ShareQuestionCard({ question, player, cpuLevel, onResult, chance, magnet, avatar, piece, sounds, turnCard = true }: ShareQuestionProps) {
  const answerSound = (right: boolean) => { const set = sounds ?? ANSWER_SOUNDS; playClip(right ? set.right : set.wrong, settings); };
  const { settings } = useSettings();
  const q = useMemo(() => shuffleChoices(question), [question]);
  // Rotating answerer (market research, 2026-10-31): on a team made from the
  // class list, a different student answers each turn, so one loud voice
  // cannot take over. Retries in the same turn keep the same student.
  const answerer = useMemo(() => {
    const m = player.members;
    if (!m || m.length < 2) { setAnswerer(player.name, null); return null; }
    const k = ANSWERED.get(player.id) ?? 0;
    const who = !chance || chance.n <= 1 ? m[k % m.length] : m[Math.max(0, k - 1) % m.length];
    if (!chance || chance.n <= 1) ANSWERED.set(player.id, k + 1);
    setAnswerer(player.name, who);
    return who;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [shown, setShown] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [cpu, setCpu] = useState<'thinking' | 'right' | 'miss' | null>(player.kind === 'cpu' ? 'thinking' : null);
  // The turn card (teacher, 2026-10-31): the player's own icon, big, and a tap
  // to start, so every team knows it is their turn. The computer's card
  // moves on by itself.
  // A second or third try in the same turn goes straight to the question.
  // The computer's card waits for a tap too (teacher, 2026-11-24).
  const [ready, setReady] = useState((!!chance && chance.n > 1) || !turnCard);
  // The answer stays up until it is tapped (teacher, 2026-11-24: "require tap to close").
  const [done, setDone] = useState<boolean | null>(null);
  const [sent, setSent] = useState(false);
  const goOn = () => { if (done === null || sent) return; setSent(true); onResult(done); };
  // The result message pops in, plays, then goes away, and only then Continue
  // shows (owner, 2026-12-04: "remove the 'you got it' after it does the
  // animation, then show the continue button", every game; the computer's and
  // another device's answer the same way).
  // A missed answer's message waits for a tap on it (owner, 2026-12-04: "pop up
  // similar to you got it but only in black text and then disappear on click").
  const missed = picked !== null && picked !== q.correctIndex;
  const [said, sayDone] = useAnswerMessage(shown ? `${picked}-${cpu}` : null, missed);

  // Little readers hear every question and its answers once it opens.
  useEffect(() => {
    if (!ready || !settings.autoRead) return;
    const id = window.setTimeout(() => speakQuestion(q, settings), 350);
    return () => window.clearTimeout(id);
  }, [q, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Share Mirror: the student's own copy shows this question.
  useEffect(() => {
    mirrorSend({ t: 'q', prompt: q.prompt, choices: q.choices, player: player.name, imageUrl: q.imageUrl, imageAlt: q.imageAlt });
    return () => mirrorSend({ t: 'clear' });
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (shown) mirrorSend({ t: 'result', picked, correct: q.correctIndex, right: picked === q.correctIndex || cpu === 'right' }); }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (player.kind !== 'cpu' || !ready) return;
    const right = Math.random() < CPU_ACCURACY[cpuLevel];
    // It thinks for a while first, so the class can follow its turn.
    const a = window.setTimeout(() => { setCpu(right ? 'right' : 'miss'); setShown(true); answerSound(right); setDone(right); }, settings.motion === 'still' ? 1000 * pace(settings) : cpuThink(settings));
    return () => { window.clearTimeout(a); };
  }, [q, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(i: number) {
    if (picked !== null || cpu) return;
    const right = i === q.correctIndex;
    setPicked(i); setShown(true);
    answerSound(right);
    window.setTimeout(() => setDone(right), settings.motion === 'still' ? 300 : 700);
  }

  if (!ready && turnCard) return <TurnCard player={player} avatar={avatar} piece={piece} answerer={answerer} onStart={() => setReady(true)} />;

  const message = cpu ? t(cpu === 'right' ? 'share.cpuRight' : 'share.cpuMiss', { name: player.name })
    : picked === null ? '' : picked === q.correctIndex ? t('share.tapRight') : chance && chance.n < chance.total ? t('share.tryAnother') : t('share.tapMiss');
  const gold = cpu ? cpu === 'right' : picked === q.correctIndex;

  return (
    // THE question card over the theme's question background (QuestionCard),
    // read from the back of the room.
    <QuestionCard
      q={q}
      who={{
        name: player.name, piece, avatar, colorIndex: player.colorIndex,
        sub: answerer ? <span className="font-bold text-sm">{t('share.answerer', { name: answerer })}</span> : player.members && <span className="font-bold text-sm text-muted truncate">{player.members.join(', ')}</span>,
      }}
      extra={<>
        {chance && chance.total === Infinity && <span className="font-bold shrink-0">{t('share.chanceOpen', { n: chance.n })}</span>}
        {chance && chance.total > 1 && chance.total !== Infinity && (
          <span className="inline-flex items-center gap-1.5 font-bold shrink-0" aria-label={t('share.chance', { n: chance.n, total: chance.total })}>
            {Array.from({ length: chance.total }, (_, k) => <span key={k} aria-hidden="true" className={`w-4 h-4 rounded-full border-std border-border ${k < chance.n - 1 ? 'bg-danger/70' : k === chance.n - 1 ? 'bg-mint' : 'bg-surface'}`} />)}
            <span className="ml-1 hidden sm:inline">{t('share.chance', { n: chance.n, total: chance.total })}</span>
          </span>
        )}
      </>}
      note={player.kind === 'teacher' && <p className="font-bold text-xl -my-1">{t('share.teacherTurn')}</p>}
      onListen={() => speakQuestion(q, settings)}
      look={(i) => {
        const isRight = shown && i === q.correctIndex;
        const isWrong = picked === i && i !== q.correctIndex;
        // A miss on a shared device shows the right answer with its check.
        return { right: isRight, wrong: isWrong, burst: isRight && picked === i, dim: shown && !isRight && !isWrong };
      }}
      canTap={picked === null && !cpu}
      onChoose={choose}
      magnet={magnet}
      status={cpu === 'thinking' ? t('share.cpuThinking', { name: player.name }) : message}
      thinking={cpu === 'thinking' ? t('share.cpuThinking', { name: player.name }) : undefined}
      message={shown && !said ? { key: `said-${picked}-${chance?.n ?? 0}`, text: message, gold, onTap: missed ? sayDone : undefined } : null}
      onContinue={done !== null && said && !sent ? goOn : undefined}
    />
  );
}

// The turn card (teacher, 2026-11-01): it comes before the player's move and
// shows only their picture, no words and no box: the animal or team icon
// floats big in the middle with a soft glow, bobbing and wiggling. Tap it and
// it goes away. The computer's goes away on its own. On a class-list team,
// the student answering is named.
export function TurnCard({ player, avatar, piece, answerer, onStart }: { player: TurnPlayer; avatar?: string; piece?: ReactNode; answerer?: string | null; onStart: () => void }) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  // Every turn card, the computer's too, waits for a tap (teacher, 2026-11-24).
  // Her whoop plays on the tap (owner, 2026-12-05), in every game.
  const start = () => { playClip(TURN_TAP_SOUND, settings); onStart(); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45" role="dialog" aria-modal="true" aria-label={t('share.turnCard', { name: player.name })}>
      <DialogFocus />
      <motion.div className="grid justify-items-center gap-4"
        initial={still ? false : { scale: 0.3, opacity: 0, rotate: -10 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={POP_IN}>
      {/* The picture is the button: no "Tap to start" label (owner, 2026-12-04:
          "It's not needed. We know that we need to tap", every game). */}
      <button type="button" onClick={start} aria-label={t('share.turnStart')} className="relative grid justify-items-center gap-4 p-6 rounded-full cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white">
        {/* A glow that spins clockwise behind the icon, which bobs and
            gently grows and shrinks (teacher, 2026-11-06). */}
        {/* Always on, slow and soft, so it shows even with calm motion settings
            (teacher, 2026-11-06: "where is the glow animation"). */}
        <span aria-hidden="true" className="turn-rays absolute left-1/2 top-1/2 w-[min(30rem,70vh)] h-[min(30rem,70vh)] -ml-[min(15rem,35vh)] -mt-[min(15rem,35vh)] rounded-full pointer-events-none" />
        <span aria-hidden="true" className="turn-halo absolute left-1/2 top-1/2 w-[min(22rem,52vh)] h-[min(22rem,52vh)] -ml-[min(11rem,26vh)] -mt-[min(11rem,26vh)] rounded-full pointer-events-none" />
        <motion.span className="relative" animate={still ? undefined : { y: [0, -12, 0], rotate: [-3, 3, -3], scale: [1, 1.06, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ filter: 'drop-shadow(0 0 18px #fff1b8) drop-shadow(0 0 36px rgba(255,241,184,0.7))' }}>
          {piece ? <span className="grid place-items-center w-[min(18rem,42vh)] h-[min(18rem,42vh)] [&>*]:!w-full [&>*]:!h-full">{piece}</span>
            : avatar ? <img src={avatar} alt="" className="w-[min(18rem,42vh)] h-[min(18rem,42vh)] object-contain" /> : <TeamBadge colorIndex={player.colorIndex} size={220} />}
        </motion.span>
      </button>
        {answerer && <span className="relative font-display text-2xl sm:text-3xl text-center rounded-pill border-bold border-border bg-mint-soft px-5 py-1">{t('share.answerer', { name: answerer })}</span>}
      </motion.div>
    </div>
  );
}
