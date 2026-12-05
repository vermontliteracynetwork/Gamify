import { useEffect, useMemo, useRef, useState } from 'react';
import HintButton from '../../engine/HintButton';
import { impact } from '../../engine/impact';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Crosshair, Question, Star } from '@phosphor-icons/react';
import { Doodle } from '../../brand/CrayonKit';
import { useMySets } from '../../data/hooks';
import { LIBRARY } from '../../data/library';
import { buzz, playEffect } from '../../engine/feedback';
import SoloLayout, { SoloMeter, SoloScore } from '../../engine/SoloStrip';
import { useGameMessages } from '../../ui/GameMessage';
import { PowerUpTray, useHeldPowerUps } from '../../engine/HeldPowerUps';
import ResultsModal from '../../engine/ResultsModal';
import { usePlayClock } from '../../engine/playClock';
import { useAsk } from '../../engine/useAsk';
import { t } from '../../i18n';
import { FullScreenButton, GameTopRow, GearButton, SettingsPanel } from '../../settings/SettingsPanel';
import CloseGameButton from '../../engine/CloseGameButton';
import { useSettings } from '../../settings/SettingsContext';
import { useGamePool } from '../../student/session';
import { pieceFill, pieceImage } from '../../theme/library';
import { ThemedPage, useGameTheme } from '../../theme/useGameTheme';
import { Slider } from '../../ui/fields';
import GameWelcome from '../GameWelcome';
import SetPicker from '../SetPicker';
import SetupWizard from '../SetupWizard';
import ThemeScreen from '../ThemeScreen';
import { useSavedSetup } from '../useSavedSetup';
import { usePowerUps } from '../../engine/usePowerUps';
import type { ThemeItem } from '../../theme/types';
import TornadoSweep from '../../engine/TornadoSweep';
import PlayOnMount from '../../ui/motion/PlayOnMount';
import { GAME_SONGS, playClip, POWER_SOUNDS, useGameMusic } from '../../engine/music';
import { powerUpSwitches } from '../../engine/PowerUpSwitches';
import { BOARD_COLOR, BUBBLE_COLORS, bubblePopManifest } from './manifest';
import { BubblePatternDefs, bubblePatterns, drawBubble, INK, PAPER } from './bubbleArt';
import {
  center, clampAngle, colorsLeft, DANGER_ROW, filled, H, lowestRow, makeBoard, MAX_ROWS, mixBoard, nextColor, nextShot, placeShot, pushRow, R, rescue,
  rowLen, SHOOTER, shotPoints, traceShot, W, type Board, type Hit, type Shot,
} from './board';

// A four-point doodle sparkle (the Classic doodle confetti) centered on x, y.
const sparkD = (x: number, y: number, s: number) => `M${x} ${y - s} C${x + s * 0.15} ${y - s * 0.2} ${x + s * 0.2} ${y - s * 0.15} ${x + s} ${y} C${x + s * 0.2} ${y + s * 0.15} ${x + s * 0.15} ${y + s * 0.2} ${x} ${y + s} C${x - s * 0.15} ${y + s * 0.2} ${x - s * 0.2} ${y + s * 0.15} ${x - s} ${y} C${x - s * 0.2} ${y - s * 0.15} ${x - s * 0.15} ${y - s * 0.2} ${x} ${y - s} Z`;
// The loaded bubble sits a little bigger on the launcher, so its color reads
// at a glance (mockup, 2026-11-24), and shrinks to size as it flies.
const LOADED = 1.4;
const flyT = (dx: number, dy: number, k: number) => `translate(${dx} ${dy}) translate(${SHOOTER.x} ${SHOOTER.y}) scale(${k}) translate(${-SHOOTER.x} ${-SHOOTER.y})`;
const NO_POP_PUSH = 5; // shots in a row without a pop before a new row slides in
type Phase = 'welcome' | 'theme' | 'setup' | 'play' | 'end';
type Step = 'question' | 'aim' | 'fly';
type Fx = { id: number; hits: Hit[]; kind: 'pop' | 'fall'; board: Board };

// Bubble Pop (launch roster, Stage 7): answer to load bubbles, then aim and
// shoot; 3 of a kind pop and anything left hanging falls. Never a loss: a
// bubble near the bottom sets off a rescue instead.
export default function BubblePop() {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const { theme, themes, playable, choose } = useGameTheme('bubble-pop');
  const { value: mine = [] } = useMySets();
  const sets = useMemo(() => [...mine, ...LIBRARY], [mine]);
  const [setup, change] = useSavedSetup('bubble-pop', { setId: LIBRARY[0].id, roundCount: 10, shotsPerRound: 3, perBreak: 1, powerUps: true , powerOff: [] as string[]});
  const setId = sets.some((s) => s.id === setup.setId) ? setup.setId : LIBRARY[0].id;
  const chosen = useMemo(() => sets.filter((s) => s.id === setId).map((set) => ({ set, starred: false })), [sets, setId]);
  const game = useGamePool(chosen);
  const { ask, cancel, asking, element, missed } = useAsk({ gameId: 'bubble-pop', mode: 'solo', pool: game.pool, classroomId: game.classroomId, studentId: game.studentId });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>('welcome');
  useGameMusic(phase === 'play', GAME_SONGS['bubble-pop'].splash, settings); // her Splash Song (owner, 2026-12-05)
  const [step, setStep] = useState<Step>('question');
  const [board, setBoard] = useState<Board>(() => makeBoard(0));
  const [level, setLevel] = useState(0);
  const [shooter, setShooter] = useState<{ now: Shot; next: Shot }>({ now: 0, next: 1 });
  // Combo: shots in a row that pop (Golden Rule pass, 2026-10-31). Its
  // callout, special shots and board news are game messages, one at a time,
  // each until tapped (owner, 2026-12-04); they wait while a question is up.
  const combo = useRef(0);
  const msgs = useGameMessages(asking);
  const [blast, setBlast] = useState<{ id: number; x: number; y: number; kind: 'rainbow' | 'burst' } | null>(null);
  const [angle, setAngle] = useState(-Math.PI / 2);
  const [shots, setShots] = useState(0);
  const [breaks, setBreaks] = useState(0);
  const [score, setScore] = useState(0);
  const [noPop, setNoPop] = useState(0);
  const [note, setNote] = useState('');
  const [fx, setFx] = useState<Fx[]>([]);
  const plan = useRef({ rounds: 10, shots: 3, perBreak: 1 });
  // Power-ups after a question break (power-up chart, owner 2026-12-05):
  // the Tornado, which mixes up all the bubbles on the board.
  const powers = usePowerUps(bubblePopManifest, theme, setup.powerUps, setup.powerOff ?? []);
  // The Tornado's mix: where each bubble flew from (by its new spot), while
  // the bubbles swirl to their new places; `mixN` makes them fly again.
  const [mix, setMix] = useState<{ from: Record<string, [number, number]>; item: ThemeItem; id: number } | null>(null);
  const [mixN, setMixN] = useState(0);
  const mixing = useRef(false);
  // Held power-ups (teacher, 2026-11-24: "power ups should wait for tap"; the
  // solo board-game standard): one earned on a right answer waits as a square
  // card under the score, centered on it, for this round's shots; a tap uses
  // it, and an unused one is gone when the round ends.
  const held = useHeldPowerUps();
  function useHeld(i: number) {
    if (step !== 'aim' || mixing.current) return;
    const it = held.use(i);
    if (it) applyNow(it);
  }
  function applyNow(it: ThemeItem) {
    // The power-up card already showed it; the board shows what it did.
    playEffect('win', settings);
    if (it.ability === 'tornado') {
      // Tornado: it sweeps over the board and the bubbles swirl into new places.
      const res = mixBoard(board);
      playClip(POWER_SOUNDS.tornado, settings);
      mixing.current = true;
      setBoard(res.board);
      setNote(t('bp.mixed'));
      if (!still) { setMix({ from: res.from, item: it, id: Date.now() }); setMixN((n) => n + 1); }
      window.setTimeout(() => { mixing.current = false; setMix(null); setNote(''); }, still ? 600 : 1700);
    }
  }
  const svg = useRef<SVGSVGElement>(null);
  const flyer = useRef<SVGGElement>(null);
  const shotCount = useRef(0);
  const pressed = useRef(false);

  const aim = useMemo(() => traceShot(board, angle), [board, angle]);

  function start() {
    plan.current = { rounds: setup.roundCount, shots: setup.shotsPerRound, perBreak: setup.perBreak };
    const b = makeBoard(0);
    setBoard(b); setLevel(0); setScore(0); setBreaks(0); setShots(0); setNoPop(0); setNote(''); setFx([]); msgs.clear(); combo.current = 0;
    mixing.current = false; setMix(null);
    held.reset();
    setShooter({ now: nextColor(b), next: nextShot(b) });
    setAngle(-Math.PI / 2);
    setPhase('play');
    void load(0);
  }

  async function load(done: number) {
    setStep('question');
    setNote(done === 0 ? '' : t('bp.answer'));
    held.endTurn(); // unused power-ups are gone after the round
    const ok = await ask({ count: plan.current.perBreak });
    if (!ok) { finish(); return; }
    const it = powers.grant();
    setShots(plan.current.shots);
    setNote('');
    setStep('aim');
    if (it) held.earn('solo', it);
    held.beginTurn('solo');
  }

  function finish() {
    setPhase('end');
    playEffect('win', settings);
    if (settings.celebrations !== 'off' && !still) void confetti({ particleCount: settings.celebrations === 'big' ? 140 : 60, spread: 80, origin: { y: 0.6 }, disableForReducedMotion: true });
  }  // The teacher's play clock or score goal ends the game the usual way (2026-10-31).
  const clock = usePlayClock({ playing: phase === 'play', score, onTimeUp: () => { if (asking) cancel(); else finish(); } });


  function addFx(hits: Hit[], kind: Fx['kind'], from: Board) {
    if (!hits.length || still) return;
    const id = ++shotCount.current;
    setFx((f) => [...f, { id, hits, kind, board: from }]);
    window.setTimeout(() => setFx((f) => f.filter((x) => x.id !== id)), 950);
  }

  function shoot(a = angle) {
    if (step !== 'aim' || shots <= 0 || phase !== 'play' || mixing.current) return;
    const { path, cell } = traceShot(board, a);
    if (!cell) return;
    setStep('fly');
    playEffect('whoosh', settings);
    const land = () => settle(cell);
    // The bubble flies along the aim path at a steady speed (bouncing off walls).
    const lens = [0];
    for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y));
    const total = lens[lens.length - 1];
    // A moderate pace along the aim line, so every shot can be followed (teacher, 2026-11-06).
    const ms = Math.max(500, (total / 34) * 1000); // the taller board (2026-11-24) keeps about the same flight time
    const t0 = performance.now();
    const frame = (now: number) => {
      const d = Math.min(1, (now - t0) / ms) * total;
      let i = 1;
      while (i < lens.length - 1 && lens[i] < d) i++;
      const k = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
      const x = path[i - 1].x + (path[i].x - path[i - 1].x) * k;
      const y = path[i - 1].y + (path[i].y - path[i - 1].y) * k;
      flyer.current?.setAttribute('transform', flyT(x - SHOOTER.x, y - SHOOTER.y, LOADED - (LOADED - 1) * Math.min(1, (d / total) * 3)));
      if (d < total) requestAnimationFrame(frame); else land();
    };
    requestAnimationFrame(frame);
  }

  function settle([r, c]: [number, number]) {
    flyer.current?.setAttribute('transform', flyT(0, 0, LOADED));
    const res = placeShot(board, r, c, shooter.now);
    let b = res.board;
    let points = shotPoints(res);
    const said: string[] = [];
    let misses = noPop;
    const at = center(board, r, c);
    const special = typeof shooter.now !== 'number' ? shooter.now : null;
    // A star burst counts at most 8 pops, so one lucky shot can't run away with a race.
    if (special === 'burst') points = Math.min(8, res.popped.length) * 10 + res.dropped.length * 20;
    if (special) {
      // A special shot: a ring where it lands, its own sound, and its name (only when it popped something).
      if (!still) setBlast({ id: Date.now(), x: at.x, y: at.y, kind: special });
      playEffect('whoosh', settings);
      buzz(45, settings);
    }
    if (res.popped.length) {
      // Every bubble in the group pops with a rising note (engagement audit, 2026-11-08).
      const n = res.popped.length + res.dropped.length;
      for (let k = 0; k < Math.min(n, 8); k++) window.setTimeout(() => playEffect('tap', settings, undefined, 1 + k * 0.1), k * 55);
      playEffect(n >= 6 ? 'win' : 'right', settings); buzz(25, settings);
      if (n >= 6) impact(settings);
      addFx(res.popped, 'pop', board); addFx(res.dropped, 'fall', board);
      misses = 0;
      combo.current += 1;
      // Combo bonus, capped at x5.
      if (combo.current >= 2) points += Math.min(5, combo.current) * 10;
      const name = special ? t(special === 'burst' ? 'bp.burst' : 'bp.rainbow') : '';
      const comboText = combo.current >= 2 ? t('bp.combo', { n: combo.current }) : '';
      if (name || comboText) said.push([name, comboText].filter(Boolean).join(' '));
    } else {
      combo.current = 0;
      playEffect('tap', settings);
      misses += 1;
    }
    if (filled(b) === 0) {
      points += 100; said.push(t('bp.cleared'));
      playEffect('win', settings);
      impact(settings);
      if (settings.celebrations !== 'off' && !still) void confetti({ particleCount: 60, spread: 70, origin: { y: 0.4 }, disableForReducedMotion: true });
      b = makeBoard(level + 1); setLevel((l) => l + 1); misses = 0;
    } else if (misses >= NO_POP_PUSH) {
      b = pushRow(b, [...new Set(b.rows.flat().filter((x): x is number => x !== null))]); misses = 0; said.push(t('bp.newRow'));
    }
    if (lowestRow(b) >= DANGER_ROW) {
      const saved = rescue(b); addFx(saved.removed, 'pop', b); b = saved.board; said.push(t('bp.rescue'));
    }
    // The XP in the meter ticks up; never a "+40" pop-up (owner, 2026-12-04).
    if (points) setScore((s) => s + points);
    setBoard(b); setNoPop(misses); setNote('');
    // The next shot stays one that can pop: a color still on the board, or a special.
    const left0 = colorsLeft(b);
    const now = typeof shooter.next === 'number' && !left0.includes(shooter.next) ? nextColor(b) : shooter.next;
    setShooter({ now, next: nextShot(b, Math.random, now) });
    const left = shots - 1;
    setShots(left);
    // The messages show one at a time; the round goes on once the last is tapped.
    const tell = (then?: () => void) => said.forEach((text, i) => msgs.say(text, i === said.length - 1 && then ? { then } : {}));
    if (left > 0) { setStep('aim'); tell(); return; }
    const done = breaks + 1;
    setBreaks(done);
    const go = done >= plan.current.rounds ? finish : () => void load(done);
    if (said.length) tell(() => window.setTimeout(go, still ? 100 : 300));
    else window.setTimeout(go, still ? 200 : done >= plan.current.rounds ? 800 : 700);
  }

  // Pointer: move (or drag) to aim, let go to shoot.
  function toAngle(e: React.PointerEvent) {
    const box = svg.current?.getBoundingClientRect();
    if (!box) return angle;
    const x = ((e.clientX - box.left) / box.width) * W;
    const y = ((e.clientY - box.top) / box.height) * H;
    return clampAngle(Math.atan2(y - SHOOTER.y, x - SHOOTER.x));
  }
  const canAim = phase === 'play' && step === 'aim';

  // Keys: arrows aim, Space or Enter shoots.
  useEffect(() => {
    if (!canAim) return;
    const onKey = (e: KeyboardEvent) => {
      if (msgs.busy || (e.target as HTMLElement | null)?.closest('input, textarea, select, [role=dialog]')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); setAngle((a) => clampAngle(a - 0.06)); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setAngle((a) => clampAngle(a + 0.06)); }
      else if (e.key === ' ' || e.key === 'Enter') { if ((e.target as HTMLElement | null)?.tagName === 'BUTTON') return; e.preventDefault(); shoot(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const patterns = bubblePatterns(theme);
  const bubble = (k: number, x: number, y: number, key?: string, cls = '', style?: React.CSSProperties) => drawBubble(patterns, k, x, y, key, cls, style);
  // Special shots, in the crayon kit's hand (owner, 2026-11-26): a rainbow
  // bubble (wedges of every bubble color, a paper sparkle doodle) and a star
  // burst (an Ink bubble with a Lemon ring and a Lemon sparkle doodle).
  const spark = (x: number, y: number, size: number, color: string) => <g transform={`translate(${x - size / 2} ${y - size / 2})`}><Doodle kind="sparkle" color={color} size={size} /></g>;
  const shotBubble = (shot: Shot, x: number, y: number) => {
    if (typeof shot === 'number') return bubble(shot, x, y);
    if (shot === 'rainbow') return (
      <g>
        {BUBBLE_COLORS.map((col, i) => { const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2, rr = R * 0.94; return <path key={i} d={`M${x} ${y} L${x + Math.cos(a0) * rr} ${y + Math.sin(a0) * rr} A${rr} ${rr} 0 0 1 ${x + Math.cos(a1) * rr} ${y + Math.sin(a1) * rr} Z`} fill={col} />; })}
        <circle cx={x} cy={y} r={R * 0.94} fill="none" stroke={INK} strokeWidth={0.15} />
        {spark(x, y, 1.15, PAPER)}
      </g>
    );
    return (
      <g>
        <circle cx={x} cy={y} r={R * 1.25} fill="none" stroke="#fabe37" strokeWidth={0.22} className={still ? '' : 'bp-ring'} style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }} />
        <circle cx={x} cy={y} r={R * 0.94} fill={INK} stroke="#fabe37" strokeWidth={0.16} />
        {spark(x, y, 1.25, '#fabe37')}
      </g>
    );
  };
  // The middle of the bubbles, for the Tornado's swirl.
  const mixMid = useMemo(() => {
    if (!mix) return { x: W / 2, y: R + 3 * Math.sqrt(3) };
    const ys = Object.keys(mix.from).map((k) => { const [r, c] = k.split(',').map(Number); return center(board, r, c).y; });
    return { x: W / 2, y: ys.reduce((a, b) => a + b, 0) / Math.max(1, ys.length) };
  }, [mix]); // eslint-disable-line react-hooks/exhaustive-deps
  const landing = aim.cell ? center(board, aim.cell[0], aim.cell[1]) : null;
  const dangerY = R + DANGER_ROW * Math.sqrt(3) - R;
  const round = Math.min(breaks + 1, plan.current.rounds);

  return (
    <ThemedPage theme={theme} menu={phase !== 'play' && phase !== 'end'}>
    <main className={phase === 'play' || phase === 'end' ? '!p-0' : 'w-full px-4 sm:px-6 pt-6 pb-4'}>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} context="bubble-pop" />
      {clock.element}
      {phase === 'play' || phase === 'end' ? <h1 className="sr-only">{bubblePopManifest.name}</h1> : <GameTopRow hint="bubble-pop" onSettings={() => setSettingsOpen(true)} />}

      {phase === 'welcome' && (
        <GameWelcome game={bubblePopManifest} onStart={() => setPhase('theme')} steps={[
          { icon: <Question weight="bold" size={22} />, text: t('bp.how1') },
          { icon: <Crosshair weight="bold" size={22} />, text: t('bp.how2') },
          { icon: <Star weight="fill" size={22} />, text: t('bp.how3') },
        ]} />
      )}
      {phase === 'theme' && <ThemeScreen gameName={bubblePopManifest.name} current={theme} themes={themes} playable={playable} onChoose={choose} onBack={() => setPhase('welcome')} onNext={() => setPhase('setup')} />}
      {phase === 'setup' && (
        <SetupWizard onBack={() => setPhase('theme')} onPlay={start} pages={[
          ...(game.assigned ? [] : [{ id: 'questions', title: t('setup.questions'), content: <SetPicker sets={sets} value={[setId]} onChange={(ids) => change({ setId: ids[0] })} /> }]),
          { id: 'options', title: t('setup.options'), content: (
            <>
              <Slider label={t('bp.rounds')} hint={t('bp.roundsHint')} min={3} max={20} value={setup.roundCount} onChange={(v) => change({ roundCount: v })} />
              <Slider label={t('bp.shotsEach')} hint={t('bp.shotsHint')} min={1} max={5} value={setup.shotsPerRound} onChange={(v) => change({ shotsPerRound: v })} />
              <Slider label={t('bp.perBreak')} hint={t('bp.perBreakHint')} min={1} max={5} value={setup.perBreak} onChange={(v) => change({ perBreak: v })} />
              {powerUpSwitches({ manifest: bubblePopManifest, theme, on: setup.powerUps, off: setup.powerOff ?? [], change })}
            </>
          ) },
        ]} />
      )}

      {(phase === 'play' || phase === 'end') && (
        // THE solo board-game layout, exactly as Match Three (owner, 2026-12-04;
        // teacher 2026-11-24: "put meter on top, adding in the moves ... xp as a
        // number"): one paper pill on top with the score as "30 XP" ticking up,
        // the meter of the game so far and one star per bubble before the next
        // question, filling in as each is shot; the held power-ups beside it; the
        // tall board centered under it with nothing at its sides. Tap or click
        // the board to shoot; no Shoot button (teacher, 2026-11-16).
        <SoloLayout
          aspect={W / H}
          tools={<span className="flex items-center gap-2 [&_button]:!w-11 [&_button]:!h-11">
            {/* One order everywhere (Brand Kit, 2026-11-24): Hint, Settings, Full screen, Close. */}
            <HintButton gameId="bubble-pop" />
            <GearButton small onClick={() => setSettingsOpen(true)} />
            <FullScreenButton small />
            <CloseGameButton />
          </span>}
          meter={<SoloMeter score={score} label={t('bp.roundOf', { n: round, total: plan.current.rounds })} meterLabel={t('bp.shots', { count: shots })}
            starsLabel={t('bp.shotsMade', { done: plan.current.shots - Math.min(shots, plan.current.shots), count: plan.current.shots })}
            round={round} rounds={plan.current.rounds} perRound={plan.current.shots} left={Math.min(shots, plan.current.shots)} />}
          score={<SoloScore><PowerUpTray manifest={bubblePopManifest} items={held.held} onUse={useHeld} disabled={phase !== 'play' || step !== 'aim'} /></SoloScore>}
          board={
          <section className="relative h-full w-fit max-w-full rounded-[1.5rem] overflow-hidden select-none touch-none p-[0.5rem]"
            style={{ ...pieceFill(theme, 'board', BOARD_COLOR), border: `0.25rem solid ${INK}`, boxShadow: `0 0.375rem 0 ${INK}` }}>
              <div className="relative h-full max-w-full" style={{ aspectRatio: `${W} / ${H}` }}>
                <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 w-full h-full overflow-visible" role="img" aria-label={t('bp.boardLabel')}
                  style={{ cursor: canAim ? 'crosshair' : 'default' }}
                  onPointerMove={(e) => { if (canAim && (e.pointerType === 'mouse' || pressed.current)) setAngle(toAngle(e)); }}
                  onPointerDown={(e) => { if (!canAim) return; pressed.current = true; setAngle(toAngle(e)); }}
                  onPointerUp={(e) => { if (!pressed.current) return; pressed.current = false; const a = toAngle(e); setAngle(a); shoot(a); }}
                  onPointerLeave={() => { pressed.current = false; }}>
                  <defs><BubblePatternDefs patterns={patterns} /></defs>
                  {/* The danger line: a fixed black dashed outline, in every theme (owner, 2026-12-04). */}
                  <line x1={0.2} x2={W - 0.2} y1={dangerY} y2={dangerY} stroke="#1d1a33" strokeWidth={0.2} strokeDasharray="0.55 0.45" strokeLinecap="round" />
                  <PlayOnMount>
                  {board.rows.slice(0, MAX_ROWS).map((row, r) => row.slice(0, rowLen(board, r)).map((k, c) => {
                    if (k === null) return null;
                    const p = center(board, r, c);
                    const key = `${level}-${r}-${c}-${board.parity}`;
                    const was = mix?.from[`${r},${c}`];
                    if (!mixN) return bubble(k, p.x, p.y, key, still ? '' : 'bp-fx', still ? undefined : { animation: 'bp-in 0.25s ease-out' });
                    // The Tornado's swirl: each bubble flies from its old spot
                    // around the middle of the bubbles to its new one.
                    const path = was ? swirl(center(board, was[0], was[1]), p, mixMid) : null;
                    return (
                      <motion.g key={`${key}-m${mixN}`} initial={path ? { x: path.x[0], y: path.y[0] } : false} animate={path ? { x: path.x, y: path.y } : { x: 0, y: 0 }}
                        transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.25 + ((r * 7 + c * 3) % 10) * 0.012 }}>
                        {bubble(k, p.x, p.y, undefined, still ? '' : 'bp-fx', still ? undefined : { animation: 'bp-in 0.25s ease-out' })}
                      </motion.g>
                    );
                  }))}
                  </PlayOnMount>
                  {fx.map((f) => f.hits.map(([r, c, k]) => {
                    const p = center(f.board, r, c);
                    return bubble(k, p.x, p.y, `fx-${f.id}-${r}-${c}`, 'bp-fx', { animation: f.kind === 'pop' ? 'bp-pop 0.7s ease-in forwards' : 'bp-fall 0.8s ease-in forwards', pointerEvents: 'none' });
                  }))}
                  {/* Paper sparkles burst out where a group popped (the mockup's sparkle). */}
                  {fx.filter((f) => f.kind === 'pop').map((f) => f.hits.slice(0, 6).map(([r, c], i) => {
                    const p = center(f.board, r, c);
                    return <path key={`sp-${f.id}-${r}-${c}`} d={sparkD(p.x, p.y, 0.95)} fill="#fffaf0" stroke={INK} strokeWidth={0.1} strokeLinejoin="round" className="bp-fx" style={{ animation: `bp-spark 0.75s ease-out ${i * 40}ms both`, pointerEvents: 'none' }} />;
                  }))}
                  {/* The aim: a dotted ink line from the shooter and a ring where it lands. */}
                  {canAim && aim.path.length > 1 && (
                    <>
                      <polyline points={aim.path.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={INK} strokeWidth={0.24} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.01 0.75" />
                      {landing && <circle cx={landing.x} cy={landing.y} r={R * 0.9} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={0.12} strokeDasharray="0.4 0.3" />}
                    </>
                  )}
                  {/* Launcher: the current bubble on a soft shadow and, beside it, the next one. */}
                  <ellipse cx={SHOOTER.x} cy={SHOOTER.y + 1.5} rx={R * 1.5} ry={R * 0.32} fill={INK} opacity={0.14} />
                  <g ref={flyer} transform={flyT(0, 0, LOADED)}>{phase === 'play' && step !== 'question' && shotBubble(shooter.now, SHOOTER.x, SHOOTER.y)}</g>
                  <text x={SHOOTER.x + 3.6} y={SHOOTER.y - 0.85} textAnchor="middle" fontSize={0.85} fontWeight={700} fill="#57506e" aria-hidden="true">{t('bp.next')}</text>
                  <g>{shotBubble(shooter.next, SHOOTER.x + 3.6, SHOOTER.y + 0.5)}</g>
                  {blast && (
                    <motion.circle key={blast.id} cx={blast.x} cy={blast.y} fill="none" stroke={blast.kind === 'burst' ? '#fabe37' : INK} strokeWidth={0.35}
                      initial={{ r: 0.5, opacity: 1 }} animate={{ r: blast.kind === 'burst' ? 5.5 : 3.5, opacity: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} onAnimationComplete={() => setBlast(null)} />
                  )}
                </svg>
                {mix && <TornadoSweep key={mix.id} item={mix.item} y={mixMid.y / H} />}
                {/* Short messages sit low on the board, clear of the bubbles. */}
                {(() => { const msg = note || (step === 'aim' ? (shooter.now === 'rainbow' ? t('bp.rainbowReady') : shooter.now === 'burst' ? t('bp.burstReady') : undefined) : undefined); return msg ? <p className="absolute left-1/2 bottom-[13%] -translate-x-1/2 max-w-[90%] text-center rounded-pill bg-[var(--paper)] px-3 py-0.5 text-sm font-bold pointer-events-none" style={{ border: `2.5px solid ${INK}`, boxShadow: `0 2px 0 ${INK}` }} role="status">{msg}</p> : null; })()}
              </div>
          </section>
          } />
      )}

      {phase === 'end' && <ResultsModal winners={pieceImage(theme, 'player') ? [{ name: t('mm.you'), colorIndex: 0, art: pieceImage(theme, 'player') }] : undefined} title={t('bp.done', { count: score })} missed={missed} againLabel={t('share.again')} onAgain={() => setPhase('welcome')} />}
      {powers.element}
      {msgs.element}
      {element}
    </main>
    </ThemedPage>
  );
}

// The Tornado's swirl from a bubble's old spot `q` to its new spot `p`, as
// offsets from `p` (the bubble is drawn at p): it circles the middle of the
// bubbles, pulled in toward it halfway, then lands. The board is wide and
// short, so the circle is squashed to an oval.
function swirl(q: { x: number; y: number }, p: { x: number; y: number }, mid: { x: number; y: number }) {
  const SQ = 3; // the oval's width over its height
  const polar = (pt: { x: number; y: number }) => ({ a: Math.atan2((pt.y - mid.y) * SQ, pt.x - mid.x), d: Math.hypot(pt.x - mid.x, (pt.y - mid.y) * SQ) });
  const from = polar(q), to = polar(p);
  let turn = to.a - from.a;
  while (turn <= 0) turn += Math.PI * 2; // always the same way round
  const xs: number[] = [], ys: number[] = [];
  for (let i = 0; i <= 6; i++) {
    const k = i / 6;
    const a = from.a + turn * k;
    const d = (from.d + (to.d - from.d) * k) * (1 - 0.45 * Math.sin(Math.PI * k));
    xs.push(mid.x + Math.cos(a) * d - p.x);
    ys.push(mid.y + (Math.sin(a) * d) / SQ - p.y);
  }
  xs[6] = 0; ys[6] = 0;
  return { x: xs, y: ys };
}
