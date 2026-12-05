import HintButton from '../../engine/HintButton';
import { makeDealer } from '../../engine/powerUps';
import { chestChoices, gemsBag, gemsShare, isGood, lightningAmount, wheelChoices } from '../../engine/powerSpec';
import { ChestPick, PotionShow, WheelSpin } from '../../engine/PowerShows';
import { ScoreRows } from '../../engine/ScoreBoard';
import TickNumber from '../../engine/TickNumber';
import { impact } from '../../engine/impact';
import { GAME_SONGS, playClip, useGameMusic } from '../../engine/music';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CPU_THINK_MS, pace } from '../../engine/pace';
import GameMessage from '../../ui/GameMessage';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowsClockwise, CheckCircle, DiceFive, FlagCheckered, HourglassHigh, Trophy } from '@phosphor-icons/react';
import { data, newId } from '../../data';
import { LIBRARY } from '../../data/library';
import { useMySets } from '../../data/hooks';
import type { MultipleChoiceQuestion } from '../../data/types';
import { buzz, playEffect } from '../../engine/feedback';
import { makeDeck } from '../../engine/picker';
import ResultsModal from '../../engine/ResultsModal';
import ShareQuestion from '../../engine/ShareQuestion';
import TeamSetup from '../../engine/TeamSetup';
import { TeamBadge } from '../../engine/TeamBadge';
import { addPoints, current, nextTurn, startTurns, TEAM_COLORS, type CpuLevel, type TurnPlayer, type TurnState } from '../../engine/turns';
import { PowerUpTray, roleOf, useHeldPowerUps } from '../../engine/HeldPowerUps';
import { powerUpSwitches } from '../../engine/PowerUpSwitches';
import PowerUpPop from '../../engine/PowerUpPop';
import { t } from '../../i18n';
import { FullScreenButton, GameTopRow, GearButton, SettingsPanel } from '../../settings/SettingsPanel';
import CloseGameButton from '../../engine/CloseGameButton';
import { useSettings } from '../../settings/SettingsContext';
import { useGamePool } from '../../student/session';
import { pieceImage } from '../../theme/library';
import { ThemedPage, useGameTheme } from '../../theme/useGameTheme';
import type { GameTheme, ThemeItem } from '../../theme/types';
import ItemArt from '../../theme/ItemArt';
import { ChoiceRow, Toggle } from '../../ui/fields';
import Title from '../../ui/Title';
import GameWelcome from '../GameWelcome';
import SetPicker from '../SetPicker';
import SetupWizard from '../SetupWizard';
import ThemeScreen from '../ThemeScreen';
import WayToPlay from '../WayToPlay';
import ShareHow from '../ShareHow';
import { useHostTeams, useSavedSetup } from '../useSavedSetup';
import { castleQuestManifest } from './manifest';
import { BoardArt, boardGround, C, CHICLE, Die2D, matPad, PARTY_COLORS, SQUARE_COLORS, WOBBLE } from './boardArt';
import { ParkScene, PK } from './park';
import { canDeal, layout, placePowers, RIGHT_XP, roll, spaceKinds, tornadoSpots, TRAIL_SPACES, trailOf, TRAILS, type Layout, type Power, type SpaceKind } from './board';
import { themeItems } from '../../theme/items';

type Phase = 'welcome' | 'theme' | 'setup' | 'play' | 'end';
type Step = 'question' | 'roll' | 'busy';
const JUMP = '/sounds/board/jump.mp3';
const DICE = '/sounds/board/dice.mp3';
// Classic look (approved mockup, teacher 2026-11-24): the park, pastel squares,
// crayon pawns and the side panel stack; Grow Year for the board's words.
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
// Dev builds and local test builds only (never a real site): localStorage
// 'dev:board-power' = 'tornado' (or 'spinner,lightning', in turn) hides that
// power-up under every square (no Lose a turn or Roll again squares), so
// each one can be checked on screen. One that can't be dealt right now
// (Bag O' Gems in Solo, Lightning with no XP to take) is not dealt at all.
function devPowers(): string[] {
  if (!import.meta.env.DEV && location.hostname !== 'localhost') return [];
  try { return (localStorage.getItem('dev:board-power') ?? '').split(',').map((x) => x.trim()).filter(Boolean); } catch { return []; }
}

// Board Game (teacher redesign, 2026-11-08): "solve the question, roll the
// dice, move the corresponding places, first to the end wins". A flat classic
// board of squares winds from Start to Finish; lose-a-turn and roll-again
// squares, and power-ups hidden under ordinary squares.
export default function CastleQuest() {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const { theme, themes, playable, choose } = useGameTheme('castle-quest');
  const { value: mine = [] } = useMySets();
  const sets = useMemo(() => [...mine, ...LIBRARY], [mine]);
  const hostTeams = useHostTeams();
  const [setup, change] = useSavedSetup('castle-quest', { setId: LIBRARY[0].id, who: 'versus' as 'teams' | 'versus', powerUps: true, trail: 'medium' as string, powerOff: [] as string[], exact: false }, hostTeams ? { who: 'teams' as const } : undefined);
  const setId = sets.some((s) => s.id === setup.setId) ? setup.setId : LIBRARY[0].id;
  const picked = useMemo(() => sets.filter((s) => s.id === setId).map((set) => ({ set, starred: false })), [sets, setId]);
  const game = useGamePool(picked);
  const deck = useMemo(() => makeDeck(game.pool), [game.pool]);
  const versus = setup.who === 'versus';
  const [team, setTeam] = useState<{ players: TurnPlayer[]; level: CpuLevel }>({ players: [], level: 'medium' });
  const [phase, setPhase] = useState<Phase>('welcome');
  useGameMusic(phase === 'play', GAME_SONGS['castle-quest'].happy, settings); // her Happy song (owner, 2026-12-05)
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [turns, setTurns] = useState<TurnState | null>(null);
  const [step, setStep] = useState<Step>('question');
  const [question, setQuestion] = useState<{ q: MultipleChoiceQuestion; setId?: string } | null>(null);
  const [missed, setMissed] = useState<MultipleChoiceQuestion[]>([]);
  const [n, setN] = useState(TRAIL_SPACES.medium);
  const [kinds, setKinds] = useState<SpaceKind[]>([]);
  const [powers, setPowers] = useState<Set<number>>(new Set());
  const [pos, setPos] = useState<number[]>([]);
  const [hop, setHop] = useState<{ who: number; k: number; ms: number }>({ who: -1, k: 0, ms: 300 });
  const [swirl, setSwirl] = useState<{ id: number; to: number[]; lifted: boolean[] } | null>(null);
  const [die, setDie] = useState(1);
  const [toss, setToss] = useState<{ id: number; rolls: number[]; mult: number; wait: boolean } | null>(null);
  // Click to go on (teacher, 2026-11-13): the die and power-up cards wait for a tap.
  const goRef = useRef<(() => void) | null>(null);
  // Every pop-up waits for a tap, the computer's too (teacher, 2026-11-24): one tap from the class goes on.
  const tapToGo = () => new Promise<void>((res) => { goRef.current = () => { goRef.current = null; res(); }; });
  // Shield: kept for the rest of the game (owner's chart, 2026-12-05).
  const [shield, setShield] = useState<boolean[]>([]);
  const [skip, setSkip] = useState<boolean[]>([]);
  // Freeze: you skip your next turn and can't move from your spot until then.
  const [frozen, setFrozen] = useState<boolean[]>([]);
  // Double Star (next roll counts double) and Two Dice (next roll is two dice).
  const [boost, setBoost] = useState<{ double: boolean; dice: boolean }>({ double: false, dice: false });
  // The shared power-up shows (Wheel, Prize Chest, Potion), one at a time.
  const [show, setShow] = useState<{ id: number; kind: 'wheel' | 'chest' | 'potion'; item: ThemeItem; items: ThemeItem[]; cpu: boolean } | null>(null);
  const showDone = useRef<((got: ThemeItem[]) => void) | null>(null);
  const dealer = useRef(makeDealer(Math.random, 1));
  const devTurn = useRef(0);
  const [banner, setBanner] = useState<{ id: number; text: string; icon?: 'lose' | 'again' | 'shield'; bad?: boolean } | null>(null);
  const [pop, setPop] = useState<{ id: number; item: ThemeItem; text: string; quiet?: boolean } | null>(null);
  const [winner, setWinner] = useState<TurnPlayer | null>(null);
  const [puff, setPuff] = useState<{ id: number; at: number } | null>(null);
  const live = useRef(true);
  const posRef = useRef<number[]>([]); posRef.current = pos;
  const turnsRef = useRef<TurnState | null>(null); turnsRef.current = turns;
  const shieldRef = useRef<boolean[]>([]); shieldRef.current = shield;
  const frozenRef = useRef<boolean[]>([]); frozenRef.current = frozen;
  const boostRef = useRef(boost); boostRef.current = boost;
  const skipRef = useRef<boolean[]>([]); skipRef.current = skip;
  const held = useHeldPowerUps();
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);

  const items = themeItems(castleQuestManifest.items, theme.items);
  const itemFor = (p: Power) => items.find((it) => it.ability === p) ?? castleQuestManifest.items!.classic!.find((it) => it.ability === p)!;
  // The power-ups this class plays with (the teacher can switch each one off).
  const pool = setup.powerUps ? items.filter((it) => !(setup.powerOff ?? []).includes(it.id)) : [];
  // Solo is one player, or two head to head / against the computer: never Bag O' Gems there.
  const soloRef = useRef(false);
  const player = turns ? current(turns) : null;
  const me = turns ? turns.turn : 0;
  const human = player?.kind !== 'cpu';
  const finish = n - 1;
  const ms = (x: number) => (still ? Math.min(x, 150) : x * pace(settings));

  // The board fills the space it is given; squares stay 1 to 1.
  const boardRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 800, h: 500 });
  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const fit = () => { const r = el.getBoundingClientRect(); if (r.width && r.height) setBox((b) => (Math.abs(b.w - r.width) + Math.abs(b.h - r.height) < 1 ? b : { w: r.width, h: r.height })); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [phase]);
  // The whole stage, so the park is drawn to its real size (the sun stays round).
  const stageRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ w: 1280, h: 760 });
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => { const r = el.getBoundingClientRect(); if (r.width && r.height) setStage((b) => (Math.abs(b.w - r.width) + Math.abs(b.h - r.height) < 1 ? b : { w: Math.round(r.width), h: Math.round(r.height) })); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [phase]);
  const narrow = stage.w < 1024;
  // Room around the squares for the paper mat, its edge and shadow, and the
  // pawns that stand up over the top row.
  const L: Layout = useMemo(() => {
    // Under the side-panel width (iPad portrait), the board stays a wide
    // rectangle like the mockup, so the last lane never leaves a tall empty mat.
    const h = narrow ? Math.max(200, Math.min(box.w * 0.85, stage.h - 330)) : box.h;
    const fitIn = (pad: number) => layout(n, Math.max(100, box.w - pad * 2), Math.max(100, h - pad * 2 - 6));
    const first = fitIn(22);
    return fitIn(matPad(first.size) + 10);
  }, [n, box.w, box.h, narrow, stage.h]);
  // iPad portrait: the board is as tall as its squares need, and the board and
  // the panel sit together in the middle of the park (no empty band).
  const boardH = L.rows * L.size + (matPad(L.size) + 10) * 2 + 6;
  const ox = (box.w - L.cols * L.size) / 2, oy = (box.h - L.rows * L.size) / 2;
  const at = (i: number) => { const c = L.cells[Math.max(0, Math.min(n - 1, i))]; return { x: ox + (c.x + 0.5) * L.size, y: oy + (c.y + 0.5) * L.size }; };
  // A little wobble per square, the same all game (surprise and irregularity).
  const wobble = WOBBLE;

  useEffect(() => { if (toss) playClip(DICE, settings, 0.8); }, [toss?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // A message card that stays until it is tapped (teacher, 2026-11-24).
  async function say(text: string, icon?: 'lose' | 'again' | 'shield', bad = false) {
    setBanner({ id: Date.now() + Math.random(), text, icon, bad });
    await tapToGo();
    setBanner(null);
  }
  function place(next: number[]) {
    posRef.current = next; setPos(next);
  }
  // XP (owner's chart, 2026-12-05): a right answer earns XP, Bag O' Gems
  // gives it, Lightning takes it. The row's number ticks up (TickNumber).
  function addXp(change: Record<string, number>) {
    let s = turnsRef.current;
    if (!s) return;
    for (const [id, n] of Object.entries(change)) s = addPoints(s, id, n);
    turnsRef.current = s; setTurns(s);
  }
  // The power-ups that fit this player right now (canDeal: no Gems in Solo,
  // no Lightning at a Shield or when it would take too much, one Shield).
  function dealable(who: number): ThemeItem[] {
    const s = turnsRef.current;
    if (!s) return [];
    const mine = s.players[who]?.score ?? 0;
    const others = s.players.filter((_, k) => k !== who).map((p) => p.score);
    const ctx = { solo: soloRef.current, shielded: !!shieldRef.current[who], lightning: lightningAmount(mine, others), good: 1, wheel: 1, chest: 1 };
    const base = pool.filter((it) => canDeal(it.ability, ctx));
    const full = { ...ctx, good: base.filter(isGood).length, wheel: wheelChoices(base).length, chest: chestChoices(base).length };
    return base.filter((it) => canDeal(it.ability, full));
  }
  function showPower(kind: 'wheel' | 'chest' | 'potion', item: ThemeItem, list: ThemeItem[], cpu: boolean) {
    return new Promise<ThemeItem[]>((res) => {
      showDone.current = (got) => { showDone.current = null; setShow(null); res(got); };
      setShow({ id: Date.now(), kind, item, items: list, cpu });
    });
  }
  // `quiet`: a held one plays her clip when it is used from the tray instead.
  async function popCard(item: ThemeItem, text: string, quiet = false) {
    setPop({ id: Date.now() + Math.random(), item, text, quiet });
    await tapToGo();
    setPop(null);
  }

  function begin(ps: TurnPlayer[]) {
    const size = TRAIL_SPACES[trailOf(setup.trail)];
    const dev = devPowers();
    const k = dev.length ? Array.from({ length: size }, (): SpaceKind => 'regular') : spaceKinds(size);
    soloRef.current = versus || ps.length < 2;
    setN(size); setKinds(k);
    setPowers(!pool.length ? new Set() : dev.length ? new Set(k.map((v, i) => (v === 'regular' && i > 0 && i < size - 1 ? i : -1)).filter((i) => i > 0)) : placePowers(k));
    devTurn.current = 0;
    dealer.current = makeDealer(Math.random, 1);
    const state = startTurns(ps);
    turnsRef.current = state;
    setTurns(state); setMissed([]); setWinner(null); setSwirl(null);
    place(ps.map(() => 0));
    setShield(ps.map(() => false)); setSkip(ps.map(() => false)); setFrozen(ps.map(() => false)); setShow(null);
    shieldRef.current = ps.map(() => false); frozenRef.current = ps.map(() => false);
    held.reset();
    setPhase('play');
    void startTurn(state);
  }
  async function startTurn(state: TurnState) {
    const i = state.turn;
    const p = current(state);
    setBoost({ double: false, dice: false });
    if (skipRef.current[i]) {
      setSkip((s) => s.map((v, k) => (k === i ? false : v)));
      // The skipped turn thaws a Freeze.
      frozenRef.current = frozenRef.current.map((v, k) => (k === i ? false : v)); setFrozen(frozenRef.current);
      setStep('busy');
      await say(t('cq.skipped', { name: p.name }), 'lose', true);
      return advance();
    }
    held.beginTurn(p.id);
    setStep('question');
    const d = deck.next();
    setQuestion({ q: d.question, setId: d.setId });
  }
  function onResult(right: boolean) {
    const s = turnsRef.current;
    if (!s || !question) return;
    const p = current(s);
    if (p.kind !== 'cpu' && p.kind !== 'teacher') {
      void data.logQuestion({ id: newId('log'), at: new Date().toISOString(), teamName: p.name, gameId: 'castle-quest', mode: versus ? 'versus' : 'share', setId: question.setId, prompt: question.q.prompt, answer: question.q.choices[question.q.correctIndex], tries: [], ms: 0, outcome: right ? 'right' : 'skipped' });
      if (!right) setMissed((m) => (m.some((x) => x.id === question.q.id) ? m : [...m, question.q]));
    }
    setQuestion(null);
    if (right) { addXp({ [p.id]: RIGHT_XP }); setStep('roll'); }
    else void endTurn();
  }

  async function walk(who: number, to: number) {
    const from = posRef.current[who];
    if (to === from) return;
    const dir = to > from ? 1 : -1;
    const speed = still ? 80 : Math.max(170, Math.min(360, Math.round(3200 / Math.abs(to - from))));
    for (let k = from; k !== to; k += dir) {
      if (!live.current) return;
      const next = [...posRef.current]; next[who] = k + dir; place(next);
      setHop((h) => ({ who, k: h.k + 1, ms: speed }));
      playClip(JUMP, settings, 0.7); // the teacher's jump sound on every hop
      await sleep(speed);
    }
    // A little dust puff where the piece lands (engagement audit, 2026-11-08).
    setPuff({ id: Date.now(), at: to });
  }
  async function throwDie(count: number, mult: number) {
    const rolls = Array.from({ length: count }, () => roll());
    setToss({ id: Date.now(), rolls, mult, wait: false });
    await sleep(still ? 500 : 1700 + (count - 1) * 500);
    setDie(rolls[rolls.length - 1]);
    playEffect('right', settings);
    // The die waits big on the screen until it is tapped, so the student can
    // count the dots before the piece moves (teacher, 2026-11-13).
    setToss((x) => (x ? { ...x, wait: true } : x));
    await tapToGo();
    setToss(null);
    return rolls;
  }
  async function rollDie() {
    if (step !== 'roll') return;
    try { await rollAndMove(); } catch { await endTurn(); }
  }
  async function rollAndMove() {
    setStep('busy');
    const b = boostRef.current;
    const mult = b.double ? 2 : 1;
    const rolls = await throwDie(b.dice ? 2 : 1, mult);
    setBoost({ double: false, dice: false });
    const by = rolls.reduce((a, r) => a + r, 0) * mult;
    const to = posRef.current[me] + by;
    // Exact roll to win (teacher, 2026-11-13): too many and the piece bounces back from the finish.
    if (setup.exact && to > finish) { await walk(me, finish - 1); await sleep(ms(200)); await walk(me, Math.max(0, finish - (to - finish))); }
    else await walk(me, Math.min(finish, to));
    await land(me);
  }
  async function land(who: number) {
    const here = posRef.current[who];
    if (here >= finish) return endTurn();
    if (powers.has(here)) {
      setPowers((m) => { const x = new Set(m); x.delete(here); return x; });
      const dev = devPowers(), can = dealable(who);
      const forced = dev.length ? can.find((x) => x.ability === dev[devTurn.current++ % dev.length]) : undefined;
      const it = dev.length ? forced : dealer.current.deal(can, 'board', ['board'], 1);
      // A Tornado moves everyone: the turn ends where it dropped you.
      if (it && (await play(who, it))) return endTurn();
    }
    const kind = kinds[posRef.current[who]];
    if (kind === 'lose') { setSkip((s) => s.map((v, k) => (k === who ? true : v))); playEffect('miss', settings); await say(t('cq.loseTurn'), 'lose', true); return endTurn(); }
    if (kind === 'again') { playEffect('win', settings); impact(settings); if (!still && settings.celebrations !== 'off' && boardRef.current) { const r = boardRef.current.getBoundingClientRect(); const p = at(posRef.current[who]); void confetti({ particleCount: 45, spread: 70, startVelocity: 28, origin: { x: (r.left + p.x) / window.innerWidth, y: (r.top + p.y) / window.innerHeight }, colors: PARTY_COLORS, disableForReducedMotion: true }); } await say(t('cq.rollAgain'), 'again'); setStep('roll'); return; }
    return endTurn();
  }
  // A hidden power-up plays as soon as it is found (owner's chart,
  // 2026-12-05). Double Star and Two Dice wait in your tray for your next
  // roll; the rest happen right away. True when the pieces were moved.
  async function play(who: number, it: ThemeItem): Promise<boolean> {
    const s = turnsRef.current;
    if (!s || !live.current) return false;
    const p = s.players[who];
    const role = roleOf(castleQuestManifest, it);
    const hint = castleQuestManifest.items?.abilities.find((x) => x.id === it.ability)?.hint ?? role;
    switch (it.ability as Power) {
      case 'double': case 'dice':
        held.earn(p.id, it);
        await popCard(it, t('pu.later', { role: hint }), true);
        return false;
      case 'shield':
        shieldRef.current = shieldRef.current.map((v, k) => (k === who ? true : v)); setShield(shieldRef.current);
        await popCard(it, hint);
        return false;
      case 'freeze':
        setSkip((v) => v.map((x, k) => (k === who ? true : x)));
        frozenRef.current = frozenRef.current.map((v, k) => (k === who ? true : v)); setFrozen(frozenRef.current);
        await popCard(it, t('pw.freeze')); // the pop card plays her Freeze sound
        return false;
      case 'lightning': {
        const zap = shieldRef.current[who] ? null : lightningAmount(p.score, s.players.filter((_, k) => k !== who).map((x) => x.score));
        if (zap === null) return false;
        addXp({ [p.id]: -zap });
        buzz(60, settings); impact(settings); // the pop card plays her Lightning sound
        await popCard(it, t('pw.lightning', { points: zap }));
        return false;
      }
      case 'gems': {
        const each = gemsShare(gemsBag(), s.players.length);
        addXp(Object.fromEntries(s.players.map((x) => [x.id, each])));
        await popCard(it, t('pw.gems', { points: each })); // the pop card plays her Bag O' Gems sound
        return false;
      }
      case 'tornado':
        await popCard(it, hint);
        await blowAway(who);
        return true;
      case 'spinner': {
        const [got] = await showPower('wheel', it, dealable(who), false);
        return got ? play(who, got) : false;
      }
      case 'chest': {
        const [got] = await showPower('chest', it, dealable(who), p.kind === 'cpu');
        return got ? play(who, got) : false;
      }
      case 'potion': {
        const pair = await showPower('potion', it, dealable(who), false);
        let moved = false;
        for (const x of pair) moved = (await play(who, x)) || moved;
        return moved;
      }
    }
    return false;
  }
  // Held power-ups wait in the tray until they are tapped before the roll.
  function applyItem(i: number) {
    const it = held.use(i);
    if (!it) return;
    // The tray plays her clip as it is used (the computer's card as it is announced).
    if (it.ability === 'double') setBoost((b) => ({ ...b, double: true }));
    if (it.ability === 'dice') setBoost((b) => ({ ...b, dice: true }));
  }
  // Tornado (teacher, 2026-11-08; owner's chart 2026-12-05): every piece is
  // lifted, swirled round and dropped on a new square, spread evenly along the
  // board. A Shield holds you down, and so does a Freeze.
  // Her Tornado sound already played on its pop card, just before the swirl.
  async function blowAway(who: number) {
    const lifted = posRef.current.map((_, i) => !shieldRef.current[i] && !frozenRef.current[i]);
    if (lifted.some(Boolean)) {
      const to = tornadoSpots(posRef.current, lifted, finish);
      setSwirl({ id: Date.now(), to, lifted });
      await sleep(still ? 400 : 3000);
      place(to);
      buzz(80, settings);
      impact(settings, true);
      await sleep(ms(500));
      setSwirl(null);
      await say(t('cq.tornadoDone'));
    }
    // The Shield shows when it blocks something (pw.shield).
    const kept = turnsRef.current!.players.filter((_, i) => shieldRef.current[i]);
    // Her Shield fanfare played once, when the Shield was found.
    if (kept.length === 1 && shieldRef.current[who]) await say(t('pw.shield'), 'shield');
    else if (kept.length) await say(t('cq.shieldKept', { name: kept.map((x) => x.name).join(', ') }), 'shield');
  }

  async function endTurn() {
    const s = turnsRef.current;
    if (!s) return;
    // After the computer's move, a pause so the class can see what happened.
    await sleep(ms(current(s).kind === 'cpu' ? 1200 : 500));
    held.endTurn();
    const done = posRef.current.findIndex((p) => p >= finish);
    if (done >= 0) {
      setWinner(s.players[done]);
      playEffect('win', settings);
      impact(settings, true);
      if (settings.celebrations !== 'off' && !still) {
        void confetti({ particleCount: 160, spread: 110, origin: { x: 0.5, y: 0.3 }, colors: PARTY_COLORS, disableForReducedMotion: true });
        window.setTimeout(() => void confetti({ particleCount: 120, spread: 80, origin: { x: 0.3, y: 0.4 }, colors: PARTY_COLORS, disableForReducedMotion: true }), 500);
      }
      await sleep(ms(2600));
      setPhase('end');
      return;
    }
    return advance();
  }
  function advance() {
    const s = turnsRef.current;
    if (!s) return;
    const next = nextTurn(s);
    turnsRef.current = next; setTurns(next);
    void startTurn(next);
  }

  // The computer thinks for a moment, then rolls by itself (teacher, 2026-11-24).
  const [thinking, setThinking] = useState(false);
  const cpuRoll = phase === 'play' && player?.kind === 'cpu' && step === 'roll' && !held.held.length && !banner && !pop && !show;
  useEffect(() => {
    if (!cpuRoll) { setThinking(false); return; }
    setThinking(true);
    const id = window.setTimeout(() => { setThinking(false); void rollDie(); }, (still ? 600 : CPU_THINK_MS) * pace(settings));
    return () => window.clearTimeout(id);
  }, [cpuRoll]); // eslint-disable-line react-hooks/exhaustive-deps

  const tray = <PowerUpTray manifest={castleQuestManifest} items={held.held} onUse={applyItem} disabled={step !== 'roll' || !!banner || !!pop || !!show} auto={!human} who={player?.name} />;
  const boosted = boost.double || boost.dice;
  const rollLabel = boost.dice && boost.double ? t('cq.rollTwoDouble') : boost.dice ? t('cq.rollTwo') : boost.double ? t('cq.rollDouble') : t('cq.roll');
  const canRoll = step === 'roll' && human && phase === 'play' && !banner && !show;
  // Just the die, big, under the power-ups: tap it to roll (teacher, 2026-11-13: no text, no box).
  const dieButton = (size: string) => (
    <motion.button type="button" onClick={() => void rollDie()} disabled={!canRoll} aria-label={rollLabel} className="rounded-[18%] disabled:cursor-default shrink-0"
      style={{ width: size, height: size, filter: canRoll ? `drop-shadow(0 0 12px ${PK.lemon}) drop-shadow(0 0 4px ${PK.butter})` : undefined }}
      animate={canRoll && !still ? { y: [0, -10, 0], rotate: [0, -6, 6, 0] } : { y: 0, rotate: 0 }} transition={canRoll ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 }}
      whileHover={canRoll && !still ? { scale: 1.1 } : undefined} whileTap={canRoll && !still ? { scale: 0.9 } : undefined}>
      <Die2D value={die} size={size} rolling={false} theme={theme} />
    </motion.button>
  );
  return (
    <ThemedPage theme={theme} menu={phase !== 'play' && phase !== 'end'}>
    <main className={phase === 'play' || phase === 'end' ? '!p-0' : 'w-full px-4 sm:px-6 pt-6 pb-6'}>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} context="castle-quest" />
      {phase !== 'play' && phase !== 'end' && <GameTopRow hint="castle-quest" onSettings={() => setSettingsOpen(true)} />}
      {phase === 'welcome' && (
        <GameWelcome game={castleQuestManifest} onStart={() => setPhase('theme')} steps={[
          { icon: <CheckCircle weight="fill" size={22} />, text: t('cq.how1') },
          { icon: <DiceFive weight="fill" size={22} />, text: t('cq.how2') },
          { icon: <FlagCheckered weight="fill" size={22} />, text: t('cq.how3') },
        ]} />
      )}
      {phase === 'theme' && <ThemeScreen gameName={castleQuestManifest.name} current={theme} themes={themes} playable={playable} onChoose={choose} onBack={() => setPhase('welcome')} onNext={() => setPhase('setup')} />}
      {phase === 'setup' && (
        <SetupWizard onBack={() => setPhase('theme')} onPlay={() => begin(team.players)} share={!versus ? { gameId: 'castle-quest', setId } : undefined} pages={[
          { id: 'way', title: t('way.title'), content: <div className="grid gap-6"><WayToPlay modes={['share', 'versus']} value={versus ? 'versus' : 'share'} onChange={(m) => change({ who: m === 'versus' ? 'versus' : 'teams' })} />{!versus && <ShareHow />}</div> },
          ...(game.assigned ? [] : [{ id: 'questions', title: t('setup.questions'), content: <SetPicker sets={sets} value={[setId]} onChange={(ids) => change({ setId: ids[0] })} /> }]),
          { id: 'options', title: t('setup.options'), content: (
            <>
              <ChoiceRow label={t('cq.trail')} value={trailOf(setup.trail)} onChange={(v) => change({ trail: v as typeof TRAILS[number] })}
                options={TRAILS.map((tr) => ({ value: tr, label: t(`cq.trail.${tr}` as 'cq.trail.short'), art: <TrailMock n={TRAIL_SPACES[tr]} /> }))} />
              <Toggle label={t('cq.exact')} hint={t('cq.exactHint')} value={!!setup.exact} onChange={(v) => change({ exact: v })} />
              {powerUpSwitches({ manifest: castleQuestManifest, theme, on: setup.powerUps, off: setup.powerOff ?? [], change, solo: versus })}
            </>
          ) },
          versus
            ? { id: 'players', title: t('setup.players'), ready: team.players.length === 2, content: <TeamSetup key="versus" mode="versus" vsComputer min={2} max={2} embedded onChange={(ps, level) => setTeam({ players: ps, level })} /> }
            : { id: 'teams', title: t('setup.teams'), ready: team.players.length > 0, content: <TeamSetup key="share" mode="share" min={1} max={10} embedded onChange={(ps, level) => setTeam({ players: ps, level })} /> },
        ]} />
      )}
      {(phase === 'play' || phase === 'end') && turns && (
        <div ref={stageRef} className="relative play-fill overflow-hidden grid grid-rows-[auto_auto] content-evenly lg:content-stretch lg:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,19rem)]" style={pieceImage(theme, 'background') ? boardGround(theme) : { background: PK.sky }}>
          {/* Classic's world: the paper-craft park (approved mockup, 2026-11-24). */}
          {!pieceImage(theme, 'background') && <ParkScene w={stage.w} h={stage.h} />}
          <h1 className="sr-only"><Title text={castleQuestManifest.name} /></h1>
          {/* The side panel (teacher, 2026-11-24: "stack in this order: leaderboard
              players, power up, die. remove how many squares to go"): the player
              rows with Butter on whose turn it is, the held power-up cards, then
              the die. Big screens: a column on the right. iPad portrait and
              small screens: one row under the board. */}
          {/* Big screens: the scoreboard's top is level with the top row of
              squares (teacher 2026-11-16, reviewer 2026-12-04), never above the
              tools' row at the top right. */}
          <div className="relative z-20 row-start-2 lg:col-start-2 lg:row-start-1 min-w-0 min-h-0 flex items-center justify-center gap-3 px-3 pb-3 lg:flex-col lg:items-stretch lg:justify-start lg:gap-3 lg:pt-[max(4rem,var(--cq-board-top))] lg:pb-3 lg:pl-0 lg:pr-4"
            style={{ ['--cq-board-top' as string]: `${Math.round((boardRef.current?.offsetTop ?? 20) + oy + L.size * 0.05)}px` }}>
            {/* THE shared scoreboard rows (owner, 2026-12-04) with each player's XP. */}
            <ScoreRows players={turns.players} now={phase === 'play' ? turns.players[turns.turn]?.id ?? null : null} compact={turns.players.length > 4}
              className={`min-w-0 shrink lg:shrink-0 max-lg:flex-1 max-lg:max-w-[30rem] ${turns.players.length > 4 ? '[&>ol]:!grid [&>ol]:!grid-cols-2 [&_.font-score]:!text-xl [&_.font-score]:!min-w-0' : ''} ${turns.players.length > 6 ? 'lg:[&>ol]:!grid-cols-2' : turns.players.length > 4 ? 'lg:[&>ol]:!grid-cols-1' : ''}`}
              piece={(p, i) => <RowPiece player={p} shield={shield[i] ? itemFor('shield') : undefined} frozen={frozen[i] ? itemFor('freeze') : undefined} />}
              detail={(p) => { const i = turns.players.indexOf(p); return shield[i] || frozen[i] ? <span className="sr-only">{shield[i] && <span role="img" aria-label={t('cq.shielded')} />}{frozen[i] && <span role="img" aria-label={t('cq.frozen')} />}</span> : null; }} />
            {/* Held power-ups wait here until they are tapped (teacher, 2026-11-24); always the top layer. */}
            {tray}
            <div className="relative grid justify-items-center content-center gap-2 shrink-0 lg:pt-1">
              {dieButton(turns.players.length > 6 ? 'clamp(4rem, 13vh, 7rem)' : 'clamp(4.5rem, 17vh, 9rem)')}
              {boosted && <BoostTag boost={boost} still={still} />}
            </div>
          </div>
          <div ref={boardRef} className="relative z-10 lg:col-start-1 lg:row-start-1 row-start-1 min-h-0 min-w-0 select-none mt-12 mx-1 lg:mt-5 lg:mb-3 lg:ml-3 lg:mr-1" style={narrow ? { height: boardH } : undefined}>
            <BoardArt L={L} ox={ox} oy={oy} n={n} kinds={kinds} theme={theme} wobble={wobble} still={still} here={null} color={player ? TEAM_COLORS[player.colorIndex % TEAM_COLORS.length] : '#fff'} />
            {turns.players.map((p, i) => {
              const here = pos[i] ?? 0;
              const same = turns.players.map((_, k) => k).filter((k) => (pos[k] ?? 0) === here);
              const slot = same.indexOf(i);
              // Up to 10 pieces share a square in a small grid (teacher, 2026-11-16).
              // Up to 4 fan out side by side near full size (Art Director, 2026-11-25:
              // never shrunk to a dot); more share the square in a small grid.
              const fan = same.length > 1 && same.length <= 4;
              const per = fan ? same.length : Math.ceil(Math.sqrt(same.length)), lines = fan ? 1 : Math.ceil(same.length / per);
              const step = fan ? L.size * 0.3 : (L.size * 0.84) / Math.max(per, lines);
              const tok = fan ? L.size * 0.6 : same.length > 1 ? step * 1.02 : L.size * 0.72;
              // A round piece sits in the middle of its square (owner, 2026-12-04: every Classic piece is a circle, never a pawn).
              const lift = fan ? L.size * 0.04 : same.length > 1 ? 0 : L.size * 0.04;
              const off = same.length > 1 ? { x: ((slot % per) - (per - 1) / 2) * step, y: (Math.floor(slot / per) - (lines - 1) / 2) * step + (fan ? (slot % 2 ? -L.size * 0.06 : L.size * 0.06) : 0) } : { x: 0, y: 0 };
              const sp = at(here);
              const sw = swirl && swirl.lifted[i] ? swirl : null;
              const on = i === turns.turn && phase === 'play';
              const cx = box.w / 2, cy = box.h / 2, R = Math.min(box.w, box.h) * 0.22;
              const a0 = (i / turns.players.length) * Math.PI * 2;
              const dest = sw ? at(sw.to[i]) : sp;
              const ring = sw ? Array.from({ length: 9 }, (_, k) => ({ x: cx + Math.cos(a0 + k * 0.9) * R * (0.6 + k * 0.06), y: cy + Math.sin(a0 + k * 0.9) * R * 0.55 - R * 0.35 })) : [];
              return (
                <motion.div key={p.id} className="absolute pointer-events-none" aria-label={t('cq.pieceAt', { name: p.name })} style={{ width: tok, height: tok, zIndex: sw ? 30 : on ? 15 : 10, translateX: '-50%', translateY: '-50%' }}
                  animate={sw && !still
                    ? { left: [sp.x, ...ring.map((q) => q.x), dest.x], top: [sp.y, ...ring.map((q) => q.y), dest.y], rotate: [0, 720], scale: [1, 1.3, 1.3, 1] }
                    : { left: sp.x + off.x, top: sp.y + off.y - lift, rotate: 0, scale: 1 }}
                  transition={sw && !still ? { duration: 2.9, ease: 'easeInOut' } : { duration: still ? 0.01 : (hop.who === i ? hop.ms : 450) / 1000, ease: 'easeOut' }}>
                  <Token player={p} on={on} shield={shield[i] ? itemFor('shield') : undefined} frozen={!!frozen[i]} still={still} hopKey={hop.who === i ? hop.k : 0} hopMs={hop.ms} />
                </motion.div>
              );
            })}
            <AnimatePresence>
              {puff && !still && (
                <motion.span key={puff.id} className="absolute pointer-events-none z-[9]" style={{ left: at(puff.at).x, top: at(puff.at).y + L.size * 0.1, translateX: '-50%', translateY: '-50%' }} initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.7 }} aria-hidden="true">
                  {[-1, 0, 1].map((d) => <motion.span key={d} className="absolute rounded-full bg-white/80 border border-[#1d1a33]/30" style={{ width: L.size * 0.22, height: L.size * 0.16 }} initial={{ x: -L.size * 0.11, y: 0, scale: 0.4 }} animate={{ x: -L.size * 0.11 + d * L.size * 0.35, y: -L.size * 0.08 - Math.abs(d) * 4, scale: 1.3 }} transition={{ duration: 0.6, ease: 'easeOut' }} />)}
                </motion.span>
              )}
              {swirl && !still && <Twister key={swirl.id} item={itemFor('tornado')} w={box.w} h={box.h} />}
              {thinking && player && !banner && (
                <motion.p key="thinking" className="absolute left-1/2 bottom-[6%] -translate-x-1/2 w-max max-w-[86%] text-2xl sm:text-3xl border-heavy border-border rounded-pill bg-surface px-5 py-1.5 pointer-events-none z-40" style={{ ...CHICLE, boxShadow: 'var(--shadow-sticker)' }}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0.01 : 0.5 }} role="status">
                  {t('cpu.thinking', { name: player.name })}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-30 [&_button]:!w-11 [&_button]:!h-11">
            {/* One order everywhere (Brand Kit, 2026-11-24): Hint, Settings, Full screen, Close. */}
            <HintButton gameId="castle-quest" />
            <GearButton small onClick={() => setSettingsOpen(true)} />
            <FullScreenButton small />
            <CloseGameButton />
          </div>
          {/* Its own presence, so each show plays its entrance (the route's
              presence starts with initial off, which would skip the spin). */}
          <AnimatePresence>
            {show?.kind === 'wheel' && <WheelSpin key={show.id} items={show.items} onDone={(it) => showDone.current?.(it ? [it] : [])} />}
            {show?.kind === 'chest' && <ChestPick key={show.id} items={show.items} cpu={show.cpu} onPick={(it) => showDone.current?.(it ? [it] : [])} />}
            {show?.kind === 'potion' && <PotionShow key={show.id} potion={show.item} items={show.items} onDone={(pair) => showDone.current?.(pair)} />}
          </AnimatePresence>
          <AnimatePresence>
            {toss && <DieToss key={toss.id} rolls={toss.rolls} wait={toss.wait} still={still} theme={theme} onGo={() => goRef.current?.()} />}
          </AnimatePresence>
        </div>
      )}
      {question && player && phase === 'play' && <ShareQuestion key={question.q.id} question={question.q} player={player} piece={<Piece player={player} size={64} />} cpuLevel={team.level} onResult={onResult} />}
      {phase === 'end' && turns && (
        <ResultsModal winners={winner ? [winner] : undefined} title={winner ? t('cq.won', { name: winner.name }) : t('share.tie')} missed={missed} againLabel={t('share.again')} onAgain={() => setPhase('welcome')}>
          <p className="font-display text-xl font-bold flex items-center gap-2 justify-center"><Trophy weight="fill" size={24} />{t('cq.built')}</p>
          {/* Everyone's XP (owner's chart, 2026-12-05); the first to Finish still wins. */}
          <ul className="list-none m-0 p-0 flex flex-wrap justify-center gap-1.5" aria-label={t('cq.xpList')}>
            {turns.players.map((p) => (
              <li key={p.id} className="flex items-center gap-1.5 rounded-pill border-std border-border bg-[var(--paper)] pl-1 pr-2.5 py-0.5 text-sm font-bold" style={{ boxShadow: '0 2px 0 var(--color-border)' }}>
                <Piece player={p} size={22} />{p.name}<span className="font-score text-lg"><TickNumber value={p.score} /> XP</span>
              </li>
            ))}
          </ul>
        </ResultsModal>
      )}
      {/* Every message is THE game message (owner, 2026-12-04): centered on the
          top layer, a tap anywhere goes on; a setback gets the blush card. */}
      {banner && <GameMessage key={banner.id} text={banner.text} tone={banner.bad ? 'bad' : undefined} onClose={() => goRef.current?.()}
        icon={banner.icon === 'lose' ? <HourglassHigh weight="fill" size={44} /> : banner.icon === 'again' ? <ArrowsClockwise weight="bold" size={44} /> : banner.icon === 'shield' ? <ItemArt item={itemFor('shield')} size={64} still={still} /> : undefined} />}
      <PowerUpPop pop={pop} onDone={() => { if (goRef.current) goRef.current(); else setPop(null); }} />
    </main>
    </ThemedPage>
  );
}

// A player's piece: a round team piece (owner, 2026-12-04: circles, never pawns)
// on a little shadow, hopping; the player's own picture wins (one picture, the
// same on the board and the rows).
function Token({ player, on, shield, frozen, still, hopKey, hopMs }: { player: TurnPlayer; on: boolean; shield?: ThemeItem; frozen: boolean; still: boolean; hopKey: number; hopMs: number }) {
  const [size, setSize] = useState(40);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const el = ref.current; if (el && Math.abs(el.offsetWidth - size) > 0.5) setSize(el.offsetWidth); });
  return (
    <div ref={ref} className={`relative w-full h-full ${!on && !still ? 'cq-idle' : ''}`} style={{ animationDelay: `${-(player.colorIndex * 0.37) % 2}s` }}>
      <span className="absolute left-1/2 bottom-[-8%] w-[80%] h-[22%] -translate-x-1/2 rounded-[50%] bg-black/25" />
      <motion.div key={hopKey} className="absolute inset-0 grid place-items-center" initial={false}
        animate={!still && hopKey ? { y: ['0%', `-${45 + ((hopKey * 37) % 20)}%`, '0%', '0%'], rotate: [0, ((hopKey * 53) % 15) - 7, 0, 0], scaleY: [1, 1.08, 0.82, 1], scaleX: [1, 0.94, 1.12, 1] } : { y: '0%' }}
        transition={{ duration: Math.max(0.08, hopMs / 1000), times: [0, 0.45, 0.8, 1], ease: 'easeOut' }} style={{ transformOrigin: '50% 100%' }}>
        {/* Whose turn: the piece glows Lemon (mockup), the row beside the board is Butter. */}
        <motion.span className="grid place-items-center" animate={on && !still ? { filter: [`drop-shadow(0 0 4px ${PK.lemon}) drop-shadow(0 0 8px ${PK.lemon})`, `drop-shadow(0 0 7px ${PK.lemon}) drop-shadow(0 0 16px ${PK.lemon})`, `drop-shadow(0 0 4px ${PK.lemon}) drop-shadow(0 0 8px ${PK.lemon})`] } : { filter: on ? `drop-shadow(0 0 6px ${PK.lemon})` : 'drop-shadow(0 0 0 rgba(0,0,0,0))' }}
          transition={on && !still ? { duration: 1.4, repeat: Infinity } : { duration: 0.2 }}>
          <Piece player={player} size={size} />
        </motion.span>
        {/* Freeze: the piece sits in pale ice until its skipped turn. */}
        {frozen && <span className="absolute -inset-[8%] rounded-full border-[3px] border-white" style={{ background: 'rgba(191,223,243,0.55)', boxShadow: 'inset 0 0 0.6rem #fff, 0 0 0.5rem #bfdff3' }} aria-label={t('cq.frozen')} />}
        {shield && <span className={`absolute -inset-[18%] rounded-full border-[4px] border-[#4ba3e8] ${still ? '' : 'cq-glow'}`} aria-label={t('cq.shielded')} />}
        {shield && <span className="absolute -right-[22%] -top-[22%] w-[48%] h-[48%] grid place-items-center" aria-hidden="true"><ItemArt item={shield} size={Math.max(14, size * 0.48)} still /></span>}
      </motion.div>
    </div>
  );
}

// The player's picture: their own art, else the round team piece (a theme's
// team piece, or Classic's circle): every Classic player piece is a circle,
// never a pawn (owner, 2026-12-04; 2026-11-08), like every other game.
function Piece({ player, size }: { player: TurnPlayer; size: number }) {
  if (player.art) return <img src={player.art} alt="" aria-hidden="true" className="object-contain shrink-0" style={{ width: size, height: size }} />;
  return <TeamBadge colorIndex={player.colorIndex} size={size} />;
}

// A player's piece in the score rows, with a small Shield (kept all game) or
// Freeze badge in its corner (ScoreRows hides the piece from screen readers;
// the row's detail says it in words).
function RowPiece({ player, shield, frozen }: { player: TurnPlayer; shield?: ThemeItem; frozen?: ThemeItem }) {
  return (
    <span className="relative">
      <span className="absolute inset-0 grid place-items-center [&>*]:!w-full [&>*]:!h-full"><Piece player={player} size={44} /></span>
      {shield && <span className="absolute -right-1.5 -bottom-1.5 w-[60%] h-[60%] grid place-items-center [&>*]:!w-full [&>*]:!h-full"><ItemArt item={shield} size={26} still /></span>}
      {frozen && <span className="absolute -left-1.5 -bottom-1.5 w-[60%] h-[60%] grid place-items-center [&>*]:!w-full [&>*]:!h-full"><ItemArt item={frozen} size={26} still /></span>}
    </span>
  );
}

// The throw: the die (or two) tumbles in over the board, big, bounces and
// lands, then waits there until it is tapped (no number under it: the
// student counts the dots, teacher 2026-11-13).
function DieToss({ rolls, wait, still, theme, onGo }: { rolls: number[]; wait: boolean; still: boolean; theme: GameTheme; onGo: () => void }) {
  const [landed, setLanded] = useState(still);
  useEffect(() => { if (still) return; const id = window.setTimeout(() => setLanded(true), 1150 + (rolls.length - 1) * 500); return () => window.clearTimeout(id); }, [still, rolls.length]);
  const size = rolls.length > 1 ? 'min(30vmin, 220px)' : 'min(40vmin, 300px)';
  return (
    <motion.div className={`absolute inset-0 z-40 grid place-items-center ${wait ? 'cursor-pointer' : 'pointer-events-none'}`} onClick={wait ? onGo : undefined}
      initial={{ backgroundColor: 'rgba(36,28,61,0)' }} animate={{ backgroundColor: 'rgba(36,28,61,0.35)' }} exit={{ opacity: 0 }}>
      <div className="flex gap-8">
        {rolls.map((r, k) => (
          <motion.button key={k} type="button" disabled={!wait} onClick={onGo} aria-label={t('cq.dieShows', { n: r })} className="rounded-[18%]"
            initial={still ? false : { x: k ? 300 : -300, y: -260, rotate: k ? 60 : -60, scale: 0.6 }}
            animate={still ? undefined : wait ? { x: 0, y: [0, -8, 0], rotate: 360 + (k ? 6 : -6), scale: [1, 1.04, 1] } : { x: [k ? 300 : -300, k ? 40 : -60, 0], y: [-260, 30, -40, 0], rotate: [k ? 60 : -60, 250, 340, 360 + (k ? 6 : -6)], scale: [0.6, 1.15, 1] }}
            transition={wait ? { duration: 1.2, repeat: Infinity } : { duration: 1.1, delay: k * 0.5, times: [0, 0.45, 0.75, 1], ease: 'easeOut' }}
            whileHover={wait && !still ? { scale: 1.08 } : undefined}
            style={{ width: size, height: size, filter: wait ? 'drop-shadow(0 0 18px #fff1b8)' : undefined }}>
            <span className="block w-full h-full [&>span]:!w-full [&>span]:!h-full [&_svg]:w-full [&_svg]:h-full"><Die2D value={r} size={300} rolling={!landed} theme={theme} /></span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}


// The tornado itself, sweeping across the board while the pieces swirl.
function Twister({ item, w, h }: { item: ThemeItem; w: number; h: number }) {
  const s = Math.min(w, h) * 0.55;
  return (
    <motion.div className="absolute z-20 pointer-events-none" style={{ width: s, height: s, top: h / 2 - s * 0.6 }}
      initial={{ left: -s, opacity: 0 }} animate={{ left: [-s, w * 0.2, w / 2 - s / 2, w * 0.6, w + s], opacity: [0, 1, 1, 1, 0], rotate: [0, -8, 8, -6, 0], scale: [0.7, 1.1, 1.25, 1.1, 0.8] }}
      exit={{ opacity: 0 }} transition={{ duration: 3, ease: 'easeInOut' }}>
      <motion.span className="block w-full h-full" animate={{ scaleX: [1, -1, 1] }} transition={{ duration: 0.5, repeat: Infinity }}><ItemArt item={item} size={s} still /></motion.span>
    </motion.div>
  );
}

function BoostTag({ boost, still }: { boost: { double: boolean; dice: boolean }; still: boolean }) {
  const text = [boost.dice ? t('cq.boostTwo') : '', boost.double ? t('cq.boostDouble') : ''].filter(Boolean).join(' ');
  return <motion.span className="text-xl px-3 py-0.5 rounded-pill border-bold border-border bg-accent" style={CHICLE} animate={still ? undefined : { scale: [1, 1.12, 1], rotate: [0, -3, 3, 0] }} transition={{ duration: 0.9, repeat: Infinity }}>{text}</motion.span>;
}

// A small picture of each board length: the same box, more squares
// (teacher, 2026-11-18: "show board grid sizes").
function TrailMock({ n }: { n: number }) {
  const W = 96, H = 64, L = layout(n, W - 6, H - 6);
  const s = L.size, ox = (W - L.cols * s) / 2, oy = (H - L.rows * s) / 2;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="rounded-md border-thin border-border" style={{ background: C.cream }}>
      {L.cells.map((c, i) => <rect key={i} x={ox + c.x * s + 0.6} y={oy + c.y * s + 0.6} width={s - 1.2} height={s - 1.2} rx={1} fill={i === 0 ? C.mint : i === n - 1 ? C.yellow : SQUARE_COLORS[i % 4]} stroke={C.ink} strokeWidth={0.5} />)}
    </svg>
  );
}
