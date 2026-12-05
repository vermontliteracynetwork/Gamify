import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import HintButton from '../../engine/HintButton';
import { CPU_THINK_MS, pace } from '../../engine/pace';
import { GAME_SONGS, playClip, useGameMusic } from '../../engine/music';

// Game Show's own sounds (teacher uploads, 2026-11-01; ledger: Pixabay).
const GS = '/sounds/game-show/';
import { motion } from 'motion/react';
import { useLocation } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CheckCircle, Trophy, UsersThree } from '@phosphor-icons/react';
import { data, newId } from '../../data';
import { useMySets } from '../../data/hooks';
import { LIBRARY } from '../../data/library';
import type { MultipleChoiceQuestion, QuestionSet } from '../../data/types';
import { playEffect } from '../../engine/feedback';
import ResultsModal from '../../engine/ResultsModal';
import { drawQuestion } from '../../engine/picker';
import { isPlayable } from '../../engine/questions';
import ShareQuestion, { TurnCard } from '../../engine/ShareQuestion';
import { PowerUpCards } from '../../engine/PowerUpSwitches';
import ScoreBoard from '../../engine/ScoreBoard';
import { TeamBadge } from '../../engine/TeamBadge';
import TeamSetup from '../../engine/TeamSetup';
import { ChoiceRow, PictureChoice, Slider } from '../../ui/fields';
import { addPoints, current, leaders, nextTurn, startTurns, type CpuLevel, type TurnPlayer, type TurnState } from '../../engine/turns';
import { t } from '../../i18n';
import { FullScreenButton, GameTopRow, GearButton, SettingsPanel } from '../../settings/SettingsPanel';
import CloseGameButton from '../../engine/CloseGameButton';
import { useSettings } from '../../settings/SettingsContext';
import GameWelcome from '../GameWelcome';
import SetPicker from '../SetPicker';
import SetupWizard from '../SetupWizard';
import WayToPlay from '../WayToPlay';
import ShareHow from '../ShareHow';
import { gameShowManifest } from './manifest';
import { useHostTeams, useSavedSetup } from '../useSavedSetup';
import { pieceFill, pieceImage } from '../../theme/library';
import { ThemedPage, useGameTheme } from '../../theme/useGameTheme';
import ThemeScreen from '../ThemeScreen';

import { CARD_GRIDS, CARD_POINTS, dealCards, gridFor, GRID_POINTS, linesFilled, whirl, type CardKind } from './cards';
import { ChestPick, PotionShow, WheelSpin } from '../../engine/PowerShows';
import { gemsBag, gemsShare, lightningAmount } from '../../engine/powerSpec';
import { POWER_SOUNDS } from '../../engine/music';
import TornadoSweep from '../../engine/TornadoSweep';
import PlayOnMount from '../../ui/motion/PlayOnMount';
import ItemArt from '../../theme/ItemArt';
import type { ThemeItem } from '../../theme/types';
import Title from '../../ui/Title';
import { useGameMessages } from '../../ui/GameMessage';
import { PopCard, PowerUpFace } from '../../engine/PowerUpPop';
import { useStageColor } from '../../theme/stageColor';
import { BulbRing, ClosedFace, Doodle, isGolden, OpenFace, STUDIO, Marquee, StudioBack, studioLook, useBoxSize, type StudioLook } from './studio';
import { themeItems } from '../../theme/items';


type Board = 'cards' | 'grid';
type Phase = 'welcome' | 'theme' | 'setup' | 'play' | 'end';
// Each card and square keeps its own id, so a Tornado can move it on the board.
interface Card { id: number; kind: CardKind; open: boolean; by?: number }
// Some squares hide a power-up, shown after a right answer (teacher, 2026-11-06).
interface Cell { id: number; col: number; points: number; used: boolean; power?: ThemeItem }
// The power-up show that is up now (owner chart, 2026-12-05), and what plays after it.
type Show = { key: number; item: ThemeItem; rest: ThemeItem[] } & (
  | { kind: 'pop'; text: string; tone?: 'bad'; gems?: number; whirl?: boolean }
  | { kind: 'wheel' | 'chest' | 'potion'; pool: ThemeItem[] }
);

export default function GameShow() {
  const { settings } = useSettings();
  const { theme, themes, playable, choose } = useGameTheme('game-show');
  const { value: mine = [] } = useMySets();
  const allSets = useMemo<QuestionSet[]>(() => [...mine, ...LIBRARY].filter((s) => s.questions.some(isPlayable)), [mine]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>('welcome');
  const hostTeams = useHostTeams();
  const [setup, change] = useSavedSetup('game-show', { board: 'cards' as Board, setIds: [LIBRARY[0].id], cardCount: 12, powerOff: [] as string[], tries: '1' as '1' | '3' | 'all', who: 'versus' as 'teams' | 'versus' }, hostTeams ? { who: 'teams' as const } : undefined);
  const versus = setup.who === 'versus';
  // Tries per turn (teacher, 2026-10-31): one, three or unlimited; one by default.
  const tries = setup.tries === 'all' ? Infinity : Number(setup.tries ?? '1');
  const { board, cardCount } = setup;
  const grid = gridFor(cardCount);
  const gap = grid.rows > 4 ? 8 : 12;
  // The theme's power-ups (Classic ones until a theme makes its own).
  const powers = themeItems(gameShowManifest.items, theme.items);
  // Category squares are worth 100 to 500, so power-up points count ten times.
  const scale = board === 'grid' ? 10 : 1;
  const powerOn = (p: { id: string }) => !setup.powerOff.includes(p.id);
  // Bag O' Gems is never in Solo, not even against the computer (owner, 2026-12-05).
  const soloFor = (n: number) => versus || n < 2;
  const hintFor = (p: ThemeItem) => gameShowManifest.items?.abilities.find((a) => a.id === p.ability)?.hint ?? '';
  // A set picked with the teacher's Play now button or a game code (?set=).
  const presetSet = new URLSearchParams(useLocation().search).get('set');
  useEffect(() => { if (presetSet && allSets.some((s) => s.id === presetSet)) change({ setIds: [presetSet], board: 'cards' }); }, [presetSet, allSets.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const setIds = setup.setIds.filter((id) => allSets.some((s) => s.id === id));
  const [team, setTeam] = useState<{ players: TurnPlayer[]; level: CpuLevel }>({ players: [], level: 'medium' });
  const [turns, setTurns] = useState<TurnState | null>(null);
  // The scores right now, for power-ups that play one after another.
  const turnsNow = useRef<TurnState | null>(null);
  turnsNow.current = turns;
  function update(fn: (s: TurnState) => TurnState) {
    if (!turnsNow.current) return;
    const next = fn(turnsNow.current);
    turnsNow.current = next;
    setTurns(next);
  }
  const [cpuLevel, setCpuLevel] = useState<CpuLevel>('medium');
  const [cards, setCards] = useState<Card[]>([]);
  const cardsNow = useRef<Card[]>([]);
  cardsNow.current = cards;
  const [cells, setCells] = useState<Cell[]>([]);
  const cellsNow = useRef<Cell[]>([]);
  cellsNow.current = cells;
  const [show, setShow] = useState<Show | null>(null);
  const handled = useRef(new Set<number>());
  const once = (key: number, fn: () => void) => { if (handled.current.has(key)) return; handled.current.add(key); fn(); };
  // Freeze: these players miss their next turn.
  const frozen = useRef(new Set<string>());
  // Tornado: the cards are whirling to new spots right now.
  const [whirling, setWhirling] = useState<ThemeItem | null>(null);
  // Cards and squares track their spots (Motion layout) so a Tornado moves them.
  const layoutOn = settings.motion !== 'still';
  const whirlTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(whirlTimer.current), []);
  const [question, setQuestion] = useState<{ q: MultipleChoiceQuestion; setId?: string; cell?: number; chance: number } | null>(null);
  const [step, setStep] = useState<'turn' | 'answer' | 'pick'>('turn');
  const [chosen, setChosen] = useState<number | null>(null);
  // A points card's prize box (power-up cards play their own show).
  const [reveal, setReveal] = useState<{ card: CardKind & { kind: 'points' } } | null>(null);
  // Each reveal's sparkle burst lands a little differently.
  const revealSeed = useRef(0);
  useEffect(() => { if (reveal) revealSeed.current = Date.now(); }, [reveal?.card]); // eslint-disable-line react-hooks/exhaustive-deps
  // The card being turned over in 3D before its prize box opens.
  const [flipping, setFlipping] = useState<number | null>(null);
  // More to play for on the cards board (teacher, 2026-11-01): a lucky card
  // that changes every turn and doubles its points, +10 for a full row or
  // column of your own cards, and +10 for three right answers in a row.
  // A rare golden card (teacher, 2026-11-13): about one game in two hides one; it pays 100.
  const golden = useRef<number | null>(null);
  // Game messages wait for the question, the flip and the prize, then show
  // one at a time until tapped (owner, 2026-12-04).
  const msgs = useGameMessages(!!reveal || !!show || !!whirling || !!question || flipping !== null);
  const toast = (text: string) => msgs.say(text);
  // Every theme plays in the studio (owner, 2026-11-26): Classic wears the
  // approved colors, any other theme the same studio drawn from its own colors,
  // backdrop and card art (studioLook), as its Theme Builder preview shows it.
  const stageColor = useStageColor('game-show');
  const look = useMemo(() => studioLook(theme, stageColor, { plain: settings.backgrounds === 'plain', calm: settings.calm }), [theme, stageColor, settings.backgrounds, settings.calm]);
  const [stageRef, box] = useBoxSize<HTMLDivElement>();
  const [gridRef, gridBox] = useBoxSize<HTMLDivElement>();
  // Below lg the scoreboard sits under the board: the board leaves room for
  // its real height (1 to 5 rows of teams) and a margin (reviewer, 2026-12-05).
  const [scoreRef, scoreBox] = useBoxSize<HTMLDivElement>();
  // A tall screen stands the card grid on its side (4 x 3 shows 3 across, 4 down).
  const tall = box.h > box.w * 1.05 && grid.cols > grid.rows;
  const dCols = tall ? grid.rows : grid.cols, dRows = tall ? grid.cols : grid.rows;
  const cardW = gridBox.w > 0 ? (gridBox.w - (dCols - 1) * gap) / dCols : 120;
  const cardBack = pieceFill(theme, 'card-back', STUDIO.butter);
  const cardBackArt = !!pieceImage(theme, 'card-back');
  const bulbs = Math.max(8, Math.min(26, Math.round((gridBox.w || box.w * 0.6) / (box.rem * 2.3))));
  // The brass intro when play starts, then the music fades in. One track for
  // both boards: the Surprise cards music plays on Categories too (owner,
  // 2026-12-05; was a second track for the grid, teacher 2026-11-01).
  useGameMusic(phase === 'play', GAME_SONGS['game-show'].cards, settings, `${GS}intro.mp3`);
  const flipTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(flipTimer.current), []);
  const [missed, setMissed] = useState<MultipleChoiceQuestion[]>([]);
  const used = useRef(new Set<string>());

  const chosenSets = allSets.filter((s) => setIds.includes(s.id));
  const player = turns ? current(turns) : null;

  function draw(sets: QuestionSet[]): { q: MultipleChoiceQuestion; setId?: string } {
    // Prefer questions not asked yet this game.
    const fresh = sets.map((set) => ({ set: { ...set, questions: set.questions.filter((q) => !used.current.has(q.id)) }, starred: false }));
    const pool = fresh.some((p) => p.set.questions.some(isPlayable)) ? fresh : sets.map((set) => ({ set, starred: false }));
    const d = drawQuestion(pool);
    used.current.add(d.question.id);
    return { q: d.question, setId: d.setId };
  }

  function begin(players: TurnPlayer[], level: CpuLevel) {
    setCpuLevel(level);
    const state = startTurns(players);
    setTurns(state);
    used.current.clear();
    setMissed([]);
    frozen.current.clear();
    setShow(null);
    const dealt = (setup as { powerUps?: boolean }).powerUps === false ? [] : powers.filter(powerOn).filter((p) => !(p.ability === 'gems' && soloFor(players.length)));
    if (board === 'cards') {
      const deck = dealCards(grid.cols * grid.rows, Math.random, dealt).map((kind, id) => ({ id, kind, open: false }));
      cardsNow.current = deck;
      setCards(deck);
      // No hidden golden or lucky cards any more: anything past plain points is a power-up (owner, 2026-12-04).
      golden.current = null;
      startTurn(state, 'cards');
    } else {
      const base = chosenSets.slice(0, 5).flatMap((_, col) => GRID_POINTS.map((points) => ({ col, points, used: false })));
      const hidden = dealCards(base.length, Math.random, dealt);
      const deal = base.map((c, id) => { const h = hidden[id]; return h.kind === 'power' ? { ...c, id, power: h.item } : { ...c, id }; });
      cellsNow.current = deal;
      setCells(deal);
      startTurn(state, 'grid');
    }
    setPhase('play');
  }

  function startTurn(_state: TurnState, b: Board = board, deck: Card[] = cards) {
    // Every turn opens with the turn card, before the move (teacher,
    // 2026-11-01). Cards: answer first, then a right answer picks a card to
    // turn over. Category grid: pick a square, then answer its question.
    setStep('turn');
    setQuestion(null);
    setChosen(null);
    // A new lucky card each turn, among the cards still closed.
    const closed = deck.map((c, i) => (c.open ? -1 : i)).filter((i) => i >= 0);
    void closed; void b;
  }

  function log(q: MultipleChoiceQuestion, setId: string | undefined, team: string, right: boolean) {
    void data.logQuestion({
      id: newId('log'), at: new Date().toISOString(), teamName: team, gameId: 'game-show', mode: 'share', setId,
      prompt: q.prompt, answer: q.choices[q.correctIndex], tries: [], ms: 0, outcome: right ? 'right' : 'skipped',
    });
  }

  function finishTurn(state: TurnState) {
    const left = board === 'grid' ? cellsNow.current.filter((c) => !c.used).length : cardsNow.current.filter((c) => !c.open).length;
    if (left === 0) { end(state); return; }
    let next = nextTurn(state);
    // Freeze (owner chart, 2026-12-05): a frozen player misses their next turn.
    for (let k = 0; k < next.players.length && frozen.current.has(current(next).id); k++) {
      frozen.current.delete(current(next).id);
      toast(t('pu.game-show.frozen', { name: current(next).name }));
      next = nextTurn(next);
    }
    turnsNow.current = next;
    setTurns(next);
    startTurn(next, board, cardsNow.current);
  }

  function end(state: TurnState) {
    setTurns(state);
    setQuestion(null);
    setPhase('end');
    playEffect('win', settings);
    if (settings.celebrations !== 'off' && settings.motion !== 'still') void confetti({ particleCount: settings.celebrations === 'big' ? 160 : 60, spread: 90, origin: { y: 0.5 }, disableForReducedMotion: true });
  }

  function onResult(right: boolean) {
    if (!turns || !question || !player) return;
    if (player.kind !== 'cpu' && player.kind !== 'teacher') log(question.q, question.setId, player.name, right);
    if (!right && player.kind !== 'cpu' && player.kind !== 'teacher') setMissed((m) => (m.some((x) => x.id === question.q.id) ? m : [...m, question.q]));

    // A miss brings a new question while tries are left.
    if (!right && question.chance < tries) {
      const sets = board === 'grid' && question.cell !== undefined ? [chosenSets[cells[question.cell].col]] : chosenSets;
      setQuestion({ ...draw(sets), cell: question.cell, chance: question.chance + 1 });
      return;
    }
    if (board === 'grid' && question.cell !== undefined) {
      const cell = cells[question.cell];
      // A square is used up only when it is won; three misses leave it open.
      const nextCells = right ? cells.map((c, i) => (i === question.cell ? { ...c, used: true } : c)) : cells;
      cellsNow.current = nextCells;
      setCells(nextCells);
      setQuestion(null);
      const scored = right ? addPoints(turns, player.id, cell.points) : turns;
      turnsNow.current = scored;
      setTurns(scored);
      // A hidden power-up plays after the points (only one that fits right now).
      if (right && cell.power && fits(cell.power, scored)) {
        playEffect('win', settings);
        if (settings.celebrations !== 'off' && settings.motion !== 'still') void confetti({ particleCount: 60, spread: 90, origin: { y: 0.45 }, disableForReducedMotion: true });
        play(cell.power);
        return;
      }
      finishTurn(scored);
      return;
    }
    setQuestion(null);
    // No hot-streak message or bonus (owner, 2026-12-05: "remove this from game show. not needed").
    if (right) {
      setStep('pick'); // now pick a card to turn over
    } else {
      setChosen(null);
      finishTurn(turnsNow.current ?? turns);
    }
  }
  // The turn card was tapped (or the computer's went away).
  function turnStarted() {
    if (board === 'cards') { setStep('answer'); setQuestion({ ...draw(chosenSets), chance: 1 }); }
    else setStep('pick');
  }

  // A team picks a closed card; its question comes up, and a right answer
  // turns the card over.
  // After a right answer, the team picks a closed card and it turns over.
  function chooseCard(i: number) {
    if (!turns || step !== 'pick' || cards[i].open || reveal || show || whirling || question || flipping !== null) return;
    setChosen(i);
    setStep('answer');
    openCard(i);
  }

  // A right answer turns the card over in place (a real 3D flip showing the
  // prize), then the prize box opens, bigger and louder for bigger prizes.
  function openCard(i: number) {
    if (!turns) return;
    setChosen(null);
    playEffect('whoosh', settings);
    // A power-up that does not fit right now (Lightning that may not be shown,
    // a Double Star with no XP to double) turns over as points instead.
    let kind = cards[i].kind;
    if (kind.kind === 'power' && !fits(kind.item, turnsNow.current ?? turns)) {
      kind = { kind: 'points', points: CARD_POINTS[Math.floor(Math.random() * CARD_POINTS.length)] };
      const swapped = kind;
      cardsNow.current = cardsNow.current.map((c, j) => (j === i ? { ...c, kind: swapped } : c));
      setCards(cardsNow.current);
    }
    playClip(`${GS}page-turn.mp3`, settings);
    if (settings.motion === 'still') { showPrize(i, kind); return; }
    setFlipping(i);
    flipTimer.current = window.setTimeout(() => { setFlipping(null); showPrize(i, kind); }, 900 * pace(settings));
  }
  function showPrize(i: number, kind: CardKind) {
    if (!turns) return;
    const tier = prizeTier(kind);
    if (tier > 1) playEffect('win', settings); // the correct sound already played
    if (isGolden(kind) && settings.celebrations !== 'off' && settings.motion !== 'still') void confetti({ particleCount: 160, spread: 120, origin: { y: 0.45 }, colors: ['#fabe37', '#fff1b8', '#ff9b28', '#fffaf0'], disableForReducedMotion: true });
    // Every prize gets a burst of confetti; bigger prizes get more (teacher, 2026-11-01).
    if (settings.celebrations !== 'off' && settings.motion !== 'still') void confetti({ particleCount: (settings.celebrations === 'big' ? 40 : 25) * tier, spread: 60 + tier * 15, origin: { y: 0.45 }, disableForReducedMotion: true });
    const me = current(turnsNow.current ?? turns);
    const opened = cardsNow.current.map((c, j) => (j === i ? { ...c, open: true, by: me.colorIndex } : c));
    cardsNow.current = opened;
    setCards(opened);
    // A full row or column of your own cards: +10 each.
    const lines = linesFilled(opened, grid.cols, i);
    if (lines) {
      update((s0) => addPoints(s0, me.id, 10 * lines));
      toast(t('tb.lineBonus', { name: me.name, n: 10 * lines }));
    }
    if (kind.kind === 'power') { play(kind.item); return; }
    const won = kind;
    update((s0) => addPoints(s0, me.id, won.points));
    setReveal({ card: won });
  }

  function closeReveal() {
    setReveal(null);
    if (turnsNow.current) finishTurn(turnsNow.current);
  }

  // Power-ups (the owner's chart, 2026-12-05). A power-up card plays the moment
  // it turns over: its own show, then its action, then the turn goes on.
  // Only power-ups that fit right now come up: Bag O' Gems never in Solo,
  // Lightning only when lightningAmount allows it, a Double Star only with XP to double.
  const othersXp = (st: TurnState) => st.players.filter((p) => p.id !== current(st).id).map((p) => p.score);
  function fits(it: ThemeItem, st: TurnState) {
    const me = current(st);
    if (it.ability === 'gems') return !soloFor(st.players.length);
    if (it.ability === 'lightning') return lightningAmount(me.score, othersXp(st)) !== null;
    if (it.ability === 'double') return me.score > 0;
    return true;
  }
  const poolFor = (st: TurnState) => powers.filter(powerOn).filter((it) => fits(it, st));

  function play(item: ThemeItem, rest: ThemeItem[] = []) {
    const st = turnsNow.current;
    if (!st) return;
    if (!fits(item, st)) { next(rest); return; }
    const me = current(st);
    const key = Date.now() + Math.random();
    const pop = (text: string, more: { tone?: 'bad'; gems?: number; whirl?: boolean } = {}) => setShow({ key, item, rest, kind: 'pop', text, ...more });
    switch (item.ability) {
      case 'double': {
        // Your XP doubles and the score ticks up (owner, 2026-12-05: no slam yet).
        const xp = me.score;
        update((s0) => addPoints(s0, me.id, xp));
        playClip(POWER_SOUNDS.double, settings); // her violin riff (owner, 2026-12-05)
        pop(t('pw.doubled', { from: xp, to: xp * 2 }));
        return;
      }
      case 'spinner': setShow({ key, item, rest, kind: 'wheel', pool: poolFor(st) }); return;
      case 'chest': setShow({ key, item, rest, kind: 'chest', pool: poolFor(st) }); return;
      case 'potion': setShow({ key, item, rest, kind: 'potion', pool: poolFor(st) }); return;
      case 'mystery': {
        // A surprise amount of XP, in tens, up to the Mystery Box's amount.
        const n = rollMystery(powerAmount(item)) * scale;
        update((s0) => addPoints(s0, me.id, n));
        // Her level-win sound when a Mystery Box is earned (owner, 2026-12-05).
        playClip(POWER_SOUNDS.mystery, settings);
        pop(t('pu.game-show.mystery', { points: n }));
        return;
      }
      case 'gems': {
        // A surprise bag split evenly between every player; every score ticks up.
        const n = gemsShare(gemsBag(), st.players.length);
        update((s0) => s0.players.reduce((x, p) => addPoints(x, p.id, n), s0));
        playClip(POWER_SOUNDS.gems, settings); // her magic wand sparkle (owner, 2026-12-05)
        pop(t('pw.gems', { points: n }), { gems: n });
        return;
      }
      case 'lightning': {
        const n = lightningAmount(me.score, othersXp(st)) ?? 0;
        update((s0) => addPoints(s0, me.id, -n));
        playClip(POWER_SOUNDS.lightning, settings); // her Lightning sound (owner, 2026-12-05)
        pop(t('pw.lightning', { points: n }), { tone: 'bad' });
        return;
      }
      case 'freeze': frozen.current.add(me.id); playClip(POWER_SOUNDS.freeze, settings); pop(t('pw.freeze'), { tone: 'bad' }); return;
      case 'tornado': pop(t('pu.game-show.tornado'), { whirl: true }); return;
      default: next(rest);
    }
  }
  // The next power-up in line (a Potion plays two), or the turn goes on.
  function next(rest: ThemeItem[]) {
    if (rest.length) { play(rest[0], rest.slice(1)); return; }
    setShow(null);
    if (turnsNow.current) finishTurn(turnsNow.current);
  }
  function closeShow(s: Show) {
    once(s.key, () => {
      if (s.kind === 'pop' && s.whirl) { setShow(null); tornado(s.item, s.rest); return; }
      next(s.rest);
    });
  }
  // Tornado (owner chart, 2026-12-05): every card or square not turned over
  // yet whirls to a new spot, maybe where a card was already won, and takes
  // that spot's XP; a power-up card keeps its power-up.
  function tornado(item: ThemeItem, rest: ThemeItem[]) {
    if (board === 'cards') {
      const cs = cardsNow.current;
      const from = whirl(cs.map((c) => !c.open));
      const moved = from.map((f, j): Card => {
        const c = cs[f], spot = cs[j];
        if (c.open) return { ...c, by: spot.open ? spot.by : undefined };
        if (c.kind.kind === 'power') return c;
        return { ...c, kind: { kind: 'points', points: spot.kind.kind === 'points' ? spot.kind.points : CARD_POINTS[Math.floor(Math.random() * CARD_POINTS.length)] } };
      });
      cardsNow.current = moved;
      setCards(moved);
    } else {
      const cs = cellsNow.current;
      const from = whirl(cs.map((c) => !c.used));
      const moved = from.map((f, j) => ({ ...cs[f], col: cs[j].col, points: cs[j].points }));
      cellsNow.current = moved;
      setCells(moved);
    }
    playClip(POWER_SOUNDS.tornado, settings);
    setWhirling(item);
    const ms = settings.motion === 'still' ? 300 : WHIRL_MS * pace(settings);
    whirlTimer.current = window.setTimeout(() => { setWhirling(null); next(rest); }, ms);
  }

  function pickCell(i: number) {
    if (!turns || step !== 'pick' || cells[i]?.used || question || reveal || show || whirling) return;
    setStep('answer');
    const set = chosenSets[cells[i].col];
    playClip(`${GS}page-turn.mp3`, settings);
    const d = draw([set]);
    setQuestion({ ...d, cell: i, chance: 1 });
  }

  // The computer's game moves: pick a card or square. Its prizes and power-up
  // shows wait for a tap from the class (teacher, 2026-11-24); a Prize Chest
  // it opens, it chooses from by itself.
  const cpuTurn = phase === 'play' && player?.kind === 'cpu';
  useEffect(() => {
    if (!cpuTurn || step !== 'pick' || question || flipping !== null || msgs.busy || reveal || show || whirling) return;
    const timer = window.setTimeout(() => {
      if (board === 'cards') {
        const closed = cards.map((c, i) => (c.open ? -1 : i)).filter((i) => i >= 0);
        if (closed.length) chooseCard(closed[Math.floor(Math.random() * closed.length)]);
      } else {
        const open = cells.map((c, i) => (c.used ? -1 : i)).filter((i) => i >= 0);
        if (open.length) pickCell(open[Math.floor(Math.random() * open.length)]);
      }
    }, (settings.motion === 'still' ? 800 : CPU_THINK_MS) * pace(settings));
    return () => window.clearTimeout(timer);
  }); // eslint-disable-line react-hooks/exhaustive-deps


  return (
    <ThemedPage theme={theme} menu={phase !== 'play' && phase !== 'end'}>
    <main className={phase === 'play' || phase === 'end' ? '!p-0' :'w-full px-4 sm:px-6 pt-6 pb-6'}>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} context="game-show" />
      {phase !== 'play' && phase !== 'end' && <GameTopRow hint="game-show" onSettings={() => setSettingsOpen(true)} />}

      {phase === 'welcome' && (
        <GameWelcome game={gameShowManifest} onStart={() => setPhase('theme')} steps={[
          { icon: <UsersThree weight="fill" size={22} />, text: t('tb.how1') },
          { icon: <CheckCircle weight="fill" size={22} />, text: t('tb.how2') },
          { icon: <Trophy weight="fill" size={22} />, text: t('tb.how3') },
        ]} />
      )}

      {phase === 'theme' && (
        <ThemeScreen gameName={gameShowManifest.name} current={theme} themes={themes} playable={playable} onChoose={choose} onBack={() => setPhase('welcome')} onNext={() => setPhase('setup')} />
      )}

      {phase === 'setup' && (
        <SetupWizard onBack={() => setPhase('theme')} onPlay={() => begin(team.players, team.level)} share={!versus ? { gameId: 'game-show', setId: setup.setIds[0] } : undefined} pages={[
          // Teams on the big screen, or two players head to head (teacher, 2026-10-31).
          { id: 'way', title: t('way.title'), content: <div className="grid gap-6"><WayToPlay modes={['share', 'versus']} value={versus ? 'versus' : 'share'} onChange={(m) => change({ who: m === 'versus' ? 'versus' : 'teams' })} />{!versus && <ShareHow />}</div> },
          { id: 'board', title: t('setup.board'), content: (
            <PictureChoice label={t('tb.board')} value={board}
              onChange={(v) => change({ board: v, setIds: v === 'cards' ? setIds.slice(0, 1) : setIds })}
              options={[
                { value: 'cards', title: t('tb.cards'), hint: t('tb.cardsHint'), art: <BoardArt kind="cards" /> },
                { value: 'grid', title: t('tb.grid'), hint: t('tb.gridHint'), art: <BoardArt kind="grid" /> },
              ]} />
          ) },
          { id: 'questions', title: t('setup.questions'), ready: setIds.length > 0, content: (
            <SetPicker sets={allSets} value={setIds} max={board === 'grid' ? 5 : 1} onChange={(ids) => change({ setIds: ids })} />
          ) },
          { id: 'options', title: t('setup.options'), content: (
            <>
              <Slider label={t('tb.tries')} min={0} max={2} value={['1', '3', 'all'].indexOf(setup.tries ?? '1')}
                show={(v) => t((['tb.tries.1', 'tb.tries.3', 'tb.tries.all'] as const)[v])} onChange={(v) => change({ tries: (['1', '3', 'all'] as const)[v] })} />
              {board === 'cards' && <ChoiceRow label={t('tb.cardCount')} value={String(grid.cols * grid.rows)} onChange={(v) => change({ cardCount: Number(v) })}
                options={CARD_GRIDS.map((g) => ({ value: String(g.cols * g.rows), label: t('tb.gridSize', { cols: g.cols, rows: g.rows }), art: <GridPreview cols={g.cols} rows={g.rows} /> }))} />}
              {/* Bag O' Gems never shows in Solo (owner, 2026-12-05). */}
              <PowerUpCards hint={t('tb.powersHint')}
                cards={powers.filter((p) => !(versus && p.ability === 'gems')).map((p) => ({ id: p.id, name: p.name, hint: hintFor(p), art: <ItemArt item={p} size={48} still />, on: powerOn(p) }))}
                onChange={(id, on) => change({ powerOff: on ? setup.powerOff.filter((x) => x !== id) : [...setup.powerOff, id] })} />
            </>
          ) },
          versus
            ? { id: 'players', title: t('setup.players'), ready: team.players.length === 2 && team.players.every((p) => p.name.trim()), content: (
              <TeamSetup key="versus" mode="versus" vsComputer min={2} max={2} embedded onChange={(players, level) => setTeam({ players, level })} />
            ) }
            : { id: 'teams', title: t('setup.teams'), ready: team.players.length > 0 && team.players.every((p) => p.name.trim()), content: (
              <TeamSetup key="share" mode="share" min={1} max={10} embedded onChange={(players, level) => setTeam({ players, level })} />
            ) },
        ]} />
      )}

      {(phase === 'play' || phase === 'end') && turns && (
        // The approved studio (mockup, teacher 2026-11-24): the board in its bulb
        // marquee with the meter on top, the scores in a column beside it (below
        // it on portrait screens), the tools top right on the valance. The board
        // fills the play space, the same in full screen (teacher, 2026-10-31).
        <div ref={stageRef} className="relative play-fill overflow-hidden" data-gs-stage="studio">
          <StudioBack w={box.w} h={box.h} rem={box.rem} look={look} />
          <div className={`relative h-full grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_clamp(12rem,19vw,17rem)] gap-3 lg:gap-[clamp(1rem,3vw,3rem)] content-center items-center max-w-[110rem] mx-auto
            [--gs-extra:var(--gs-score,6rem)] lg:[--gs-extra:0rem] [--gs-rim:1.05rem] [--gs-inner:0.6rem] [--gs-top:3.6rem] lg:[--gs-top:3.1rem] [--gs-bottom:1.25rem] [--gs-side:max(3%,0.6rem)] sm:[--gs-side:max(9.5%,3rem)] [--gs-cell:2rem] sm:[--gs-cell:2.6rem] max-sm:items-start`}
            style={{ padding: 'var(--gs-top) var(--gs-side) var(--gs-bottom)', ...(scoreBox.h ? { ['--gs-score' as string]: `${Math.ceil(scoreBox.h + 0.75 * scoreBox.rem + 12)}px` } : {}) }}>
          <h1 className="sr-only"><Title text={t('tb.title')} /></h1>
          <div className={`absolute top-[0.45rem] right-[max(1rem,2%)] flex items-center gap-1.5 z-10 [&_button]:!w-11 [&_button]:!h-11`}>
            {/* One order everywhere (Brand Kit, 2026-11-24): Hint, Settings, Full screen, Close. */}
            <HintButton gameId="game-show" />
            <GearButton small onClick={() => setSettingsOpen(true)} />
            <FullScreenButton small />
            <CloseGameButton />
          </div>
          <section className="relative grid justify-items-center gap-[0.6rem] min-w-0 @container">
            {/* Bonus messages (full line, hot streak): one at a time, and only once the
                card and its prize have closed (owner, 2026-12-04: "never show two
                messages stacked ... always pop the card first then the message"). */}
            {msgs.element}
            {/* The computer thinks out loud before it picks (teacher, 2026-11-24). */}
            {cpuTurn && step === 'pick' && !question && !reveal && !show && !whirling && flipping === null && player && (
              <p className="fixed left-1/2 bottom-6 -translate-x-1/2 z-40 font-display text-2xl sm:text-3xl bg-surface border-heavy border-border rounded-pill px-6 py-2 pointer-events-none" style={{ boxShadow: 'var(--shadow-sticker)' }} role="status">{t('cpu.thinking', { name: player.name })}</p>
            )}
            {/* Whose turn shows as the Butter row in the scores (teacher, 2026-11-24); screen readers hear it. */}
            {phase === 'play' && player && (
              <p className="sr-only" aria-live="polite">{step === 'pick' && !question ? (board === 'cards' ? t('tb.pickCard', { name: player.name }) : t('tb.pickCell', { name: player.name })) : t('share.whoseTurn', { name: player.name })}</p>
            )}

            {/* No cards-turned meter on top of the board (owner, 2026-12-04). */}

            {board === 'cards' && (
              // The cards fill the space left on screen, all the same size
              // (teacher, 2026-10-31), and are always horizontal (300 x 220, never
              // taller than 0.75 times their width) at any grid size (teacher,
              // 2026-11-01). On a tall screen the grid stands on its side, so a
              // 4 x 3 board is 3 across and 4 down; rows and columns swap together,
              // so a full row or column is still a full line.
              <Frame look={look} bulbs={bulbs} chase={settings.motion === 'full' && !settings.calm}>
              <div ref={gridRef} className="grid relative"
                style={{ gap, gridTemplateColumns: `repeat(${dCols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${dRows}, minmax(0, 1fr))`,
                  width: `calc(100cqw - 2 * ${FRAME})`,
                  height: `min(calc(var(--play-h) - var(--gs-top) - var(--gs-bottom) - var(--gs-extra) - 2 * ${FRAME} - 8px), calc(${dRows} * (100cqw - 2 * ${FRAME} - ${(dCols - 1) * gap}px) / ${dCols} * ${CARD_RATIO} + ${(dRows - 1) * gap}px))` }}>
                {cards.map((c, i) => {
                  const r = Math.floor(i / grid.cols), col = i % grid.cols;
                  const place = tall ? { gridRow: col + 1, gridColumn: r + 1 } : {};
                  return (
                  <motion.button
                    key={c.id}
                    type="button"
                    onClick={() => chooseCard(i)}
                    disabled={c.open || step !== 'pick' || !!reveal || !!show || !!whirling || !!question || player?.kind === 'cpu'}
                    aria-label={c.open ? t('tb.cardTaken', { n: i + 1, team: turns.players.find((p) => p.colorIndex === c.by)?.name ?? '' }) : t('tb.card', { n: i + 1 })}
                    // Tornado: the closed cards fly to their new spots, tumbling as they go.
                    layout={layoutOn ? 'position' : false}
                    animate={whirling && !c.open && settings.motion !== 'still' ? { rotate: [0, -16, 12, -7, 0], scale: [1, 0.82, 0.88, 1.06, 1] } : c.open && settings.motion !== 'still' ? { rotateY: [90, 0] } : undefined}
                    transition={whirling ? { duration: WHIRL_S, ease: 'easeInOut', layout: { duration: WHIRL_S, ease: [0.45, 0, 0.2, 1], delay: (c.id % 5) * 0.04 } } : { duration: 0.35 }}
                    className={`relative w-full h-full min-h-0 rounded-[0.9rem] ${flipping === i || whirling ? 'overflow-visible z-10' : 'overflow-hidden'} ${!c.open && !whirling ? 'tile-wiggle' : ''} ${chosen === i ? 'ring-[6px] ring-accent -translate-y-1' : ''}`}
                    // A flipped card is gone (owner, 2026-12-04): its spot shows the board behind it.
                    style={{ ...place, border: `3px solid ${flipping === i || c.open ? 'transparent' : STUDIO.ink}`, boxShadow: flipping === i || c.open ? 'none' : `0 4px 0 ${STUDIO.ink}`, ...(c.open && flipping !== i ? { visibility: 'hidden' as const } : {}) }}
                  >
                    {flipping === i ? (
                      // A right answer turns the card over in 3D, then the prize box opens.
                      <span className="absolute -inset-[3px]" style={{ perspective: 900 }} aria-hidden="true">
                        {/* A CSS keyframe turn (lift, turn, settle): Motion's rotateY jumped straight to the end here. */}
                        <span className="absolute inset-0 gs-flip" style={{ transformStyle: 'preserve-3d', animationDuration: `${0.65 * pace(settings)}s` }}>
                          <ClosedFace fill={cardBack} art={!cardBackArt} dash={look.dash} w={cardW} edge style={{ backfaceVisibility: 'hidden' }} />
                          <OpenFace kind={c.kind} by={player?.colorIndex ?? 0} w={cardW} edge style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', boxShadow: `0 0 24px 6px ${STUDIO.butter}` }} />
                        </span>
                      </span>
                    ) : c.open ? null : <ClosedFace fill={cardBack} art={!cardBackArt} dash={look.dash} w={cardW} />}
                    {/* Number the spots: each closed card wears its number for video-call play (owner, 2026-11-30). */}
                    {settings.callouts && !c.open && flipping !== i && <span className="absolute top-[6%] left-[6%] min-w-[1.9em] h-[1.9em] px-1 rounded-full grid place-items-center font-bold text-[clamp(0.8rem,2.2cqw,1.6rem)] leading-none bg-white" style={{ border: `2px solid ${STUDIO.ink}`, color: STUDIO.ink }} aria-hidden="true">{i + 1}</span>}
                    {/* The lucky card stays a secret until it is won (teacher, 2026-11-06). */}
                  </motion.button>
                  );
                })}
                {whirling && settings.motion !== 'still' && <TornadoSweep item={whirling} ms={WHIRL_MS * pace(settings)} />}
              </div>
              </Frame>
            )}

            {board === 'grid' && (
              // Category squares in the same marquee; room inside the scroll box for
              // the bottom row's outline and shadow (teacher, 2026-10-31: never cut off).
              <Frame look={look} bulbs={bulbs} chase={settings.motion === 'full' && !settings.calm}>
              <div className={`relative p-1.5 -m-1.5 ${whirling ? 'overflow-visible' : 'overflow-x-auto'}`} style={{ width: `calc(100cqw - 2 * ${FRAME})` }}>
                <div className="grid gap-1 sm:gap-2 min-w-[min(560px,100%)]" style={{ gridTemplateColumns: `repeat(${Math.min(5, chosenSets.length)}, minmax(0, 1fr))`, gridTemplateRows: 'auto repeat(5, minmax(var(--gs-cell), 1fr))', height: `max(calc(var(--gs-cell) * 5 + 6rem), calc(var(--play-h) - var(--gs-top) - var(--gs-bottom) - var(--gs-extra) - 2 * ${FRAME} - var(--gs-grid-off, 3.25rem)))` }}>
                  {chosenSets.slice(0, 5).map((s) => (
                    <div key={s.id} className={`min-h-10 sm:min-h-14 rounded-[0.8rem] font-display font-black text-center flex items-center justify-center px-0.5 py-1 sm:p-2 ${chosenSets.length > 4 ? 'text-[0.65rem]' : chosenSets.length > 2 ? 'text-[0.7rem]' : 'text-sm'} leading-tight [overflow-wrap:anywhere] [hyphens:auto] sm:text-lg [-webkit-text-stroke:0.4px_currentColor]`} style={{ background: STUDIO.paper, border: `3px solid ${STUDIO.ink}` }}><span lang="en" className="min-w-0 max-w-full" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word', hyphens: 'auto' }}>{s.name}</span></div>
                  ))}
                  {GRID_POINTS.map((points) => chosenSets.slice(0, 5).map((s, col) => {
                    const i = cells.findIndex((c) => c.col === col && c.points === points);
                    const cell = cells[i];
                    return (
                      <motion.button key={cell?.id ?? `${col}-${points}`} type="button" onClick={() => pickCell(i)}
                        disabled={!cell || cell.used || step !== 'pick' || !!question || !!show || !!whirling || player?.kind === 'cpu'}
                        aria-label={cell?.used ? t('tb.cellUsed', { set: s.name, points }) : t('tb.cell', { set: s.name, points })}
                        layout={layoutOn ? 'position' : false}
                        animate={whirling && !cell?.used && settings.motion !== 'still' ? { rotate: [0, -16, 12, -7, 0], scale: [1, 0.82, 0.88, 1.06, 1] } : undefined}
                        transition={{ duration: WHIRL_S, ease: 'easeInOut', layout: { duration: WHIRL_S, ease: [0.45, 0, 0.2, 1], delay: ((cell?.id ?? 0) % 5) * 0.04 } }}
                        className={`relative rounded-[0.8rem] text-2xl sm:text-3xl tabular-nums ${cell?.used ? 'text-faint' : whirling ? 'z-10' : 'tile-wiggle'}`}
                        // Point numbers in Grow Year (owner, 2026-12-04).
                        // No pill behind the number, just a slight lift so it stands out (owner, 2026-12-05).
                        style={{ fontFamily: "'Grow Year', var(--font-display)", color: STUDIO.ink, textShadow: '0 3px 0 rgba(255,250,240,0.95), 0 5px 6px rgba(29,26,51,0.28)', border: `3px solid ${STUDIO.ink}`,
                          ...(cell?.used ? { visibility: 'hidden' as const } : { boxShadow: `0 4px 0 ${STUDIO.ink}`, ...cardBack }) }}>
                        {cell?.used ? '' : points}
                      </motion.button>
                    );
                  }))}
                </div>
                {whirling && settings.motion !== 'still' && <TornadoSweep item={whirling} ms={WHIRL_MS * pace(settings)} />}
              </div>
              </Frame>
            )}

            {/* One pop-up at a time (reviewer, 2026-12-05): a last line message is tapped away before the results open. */}
            {phase === 'end' && !msgs.busy && (
              <ResultsModal winners={leaders(turns)} title={leaders(turns).length > 1 ? t('share.tie') : t('share.winner', { name: leaders(turns)[0].name })}
                missed={missed} againLabel={t('share.again')} onAgain={() => setPhase('welcome')}>
              </ResultsModal>
            )}
          </section>

          {/* The scoreboard's top lines up with the board's top (owner, 2026-12-04). */}
          <div ref={scoreRef} className="min-w-0 grid lg:self-start max-sm:[&_ol]:grid max-sm:[&_ol]:grid-cols-2">
          {/* Lights round the scoreboard (owner, 2026-12-05): chasing as the game goes on, solid in calm mode, the same in every theme. */}
          <BulbRing chase={settings.motion === 'full' && !settings.calm}><ScoreBoard turns={turns} playing={phase === 'play'} /></BulbRing>
          </div>
          </div>
        </div>
      )}

      {question && player && phase === 'play' && <ShareQuestion key={`${question.q.id}-${question.chance}`} question={question.q} player={player} cpuLevel={cpuLevel} onResult={onResult} chance={{ n: question.chance, total: tries }} turnCard={false} />}
      {phase === 'play' && step === 'turn' && player && !reveal && !show && !whirling && !msgs.busy && <TurnCard key={player.id} player={player} onStart={turnStarted} />}

      {/* Shows mounted mid-game play from their start (PlayOnMount: the page's
          AnimatePresence would make them jump to their end). */}
      <PlayOnMount>
      {reveal && turns && (
        // THE pop card (engine/PowerUpPop, owner 2026-12-04: "dont show x or
        // continue buttons. just tap screen anwhere to close"): bigger prizes, a
        // bigger show, with sun rays behind big ones.
        <PopCard wide label={t('tb.reveal.points', { points: reveal.card.points })} onClose={closeReveal} tone={isGolden(reveal.card) ? 'gold' : undefined} z={50}
          rays={isGolden(reveal.card) ? 'gold' : prizeTier(reveal.card) === 3 ? 'strong' : 'soft'}>
            {/* The points count up, bigger for bigger prizes: a big bouncing number
                with streamers flying out of the card (teacher, 2026-11-01: no star,
                more celebratory). */}
            {settings.motion !== 'still' && Array.from({ length: 14 }, (_, k) => (
              <motion.span key={k} aria-hidden="true" className="absolute w-2.5 h-4 rounded-sm pointer-events-none" style={{ left: '50%', top: '34%', background: [STUDIO.pink, '#4ba3e8', STUDIO.grape, '#22b04a', STUDIO.lemon, STUDIO.orange][k % 6], border: `1.5px solid ${STUDIO.ink}` }}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: Math.cos((k / 14) * Math.PI * 2) * 210, y: Math.sin((k / 14) * Math.PI * 2) * 140 + 40, rotate: 360 + k * 40, opacity: 0 }} transition={{ duration: 1.4, ease: 'easeOut', delay: 0.15 }} />
            ))}
            <motion.p className="relative font-display font-bold leading-none" style={{ fontSize: `${4 + prizeTier(reveal.card)}rem`, color: STUDIO.lemon, WebkitTextStroke: `3px ${STUDIO.ink}`, paintOrder: 'stroke', textShadow: `0 5px 0 ${STUDIO.ink}` }} aria-hidden="true"
              initial={settings.motion === 'still' ? false : { scale: 0.3, rotate: -10 }} animate={{ scale: [0.3, 1.25, 1], rotate: [-10, 6, 0] }} transition={{ duration: 0.8, ease: 'easeOut' }}>
              +<CountUp to={reveal.card.points} still={settings.motion === 'still'} />
            </motion.p>
            <p className="relative font-display text-4xl leading-tight">{reveal.card.golden ? t('tb.pointsGolden') : reveal.card.lucky ? t('tb.pointsLucky') : t(prizeTier(reveal.card) === 3 ? 'tb.pointsBig' : 'tb.pointsWord')}</p>
        </PopCard>
      )}

      {/* Power-up shows (owner chart, 2026-12-05): the shared Wheel, Prize Chest,
          Potion, and THE pop card for the rest. */}
      {show && turns && (
        show.kind === 'wheel' ? <WheelSpin key={show.key} items={show.pool} onDone={(it) => once(show.key, () => (it ? play(it, show.rest) : next(show.rest)))} />
        : show.kind === 'chest' ? <ChestPick key={show.key} items={show.pool} cpu={current(turns).kind === 'cpu'} onPick={(it) => once(show.key, () => (it ? play(it, show.rest) : next(show.rest)))} />
        : show.kind === 'potion' ? <PotionShow key={show.key} potion={show.item} items={show.pool} onDone={(pair) => once(show.key, () => (pair.length ? play(pair[0], [...pair.slice(1), ...show.rest]) : next(show.rest)))} />
        : show.kind === 'pop' && (
          <PopCard key={show.key} wide label={`${show.item.name}: ${show.text}`} onClose={() => closeShow(show)} tone={show.tone} z={50} rays={show.tone ? undefined : 'strong'}>
            <PowerUpFace big item={show.item} title={`${show.item.name}!`} seed={Math.round(show.key)} text={show.text} />
            {show.gems !== undefined && (
              // Every team's share springs in under the bag.
              <span className="relative flex flex-wrap justify-center gap-2">
                {turns.players.map((p, k) => (
                  <motion.span key={p.id} className="flex items-center gap-1.5 font-display text-2xl rounded-pill bg-white px-3 py-1" style={{ border: `2.5px solid ${STUDIO.ink}` }}
                    initial={settings.motion === 'still' ? false : { scale: 0, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ delay: 0.9 + k * 0.12, type: 'spring', stiffness: 260, damping: 12 }}>
                    <TeamBadge colorIndex={p.colorIndex} size={28} />+{show.gems}
                  </motion.span>
                ))}
              </span>
            )}
          </PopCard>
        )
      )}
      </PlayOnMount>
    </main>
    </ThemedPage>
  );
}

// Cards are the template's 300 x 220 (Brand Kit pieces), always wider than tall.
const CARD_RATIO = 220 / 300;
// The marquee's thickness on each side: its ink edge, rim, inner edge and inner pad.
const FRAME = '(7px + var(--gs-rim) + var(--gs-inner))';

// The bulb marquee round the board, in the theme's studio colors.
function Frame({ look, bulbs, chase, children }: { look: StudioLook; bulbs: number; chase: boolean; children: ReactNode }) {
  return <Marquee bulbs={bulbs} chase={chase} look={look}>{children}</Marquee>;
}

// How big a prize is: 1 small, 2 medium, 3 big (40 or more, or a power-up).
const prizeTier = (k: CardKind) => (k.kind === 'power' ? 3 : k.points >= 40 ? 3 : k.points >= 30 ? 2 : 1);

function CountUp({ to, still }: { to: number; still: boolean }) {
  const [n, setN] = useState(still ? to : 0);
  useEffect(() => {
    if (still) { setN(to); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (ts: number) => { const f = Math.max(0, Math.min(1, (ts - t0) / 650)); setN(Math.round(to * (1 - (1 - f) ** 3))); if (f < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, still]);
  return <span className="tabular-nums">{n}</span>;
}

const powerAmount = (it: ThemeItem) => it.amount ?? 100;
// How long a Tornado's whirl takes.
const WHIRL_S = 1.1;
const WHIRL_MS = 1500;

// A surprise number of points, in tens, from 10 up to the amount.
const rollMystery = (max: number) => 10 * (1 + Math.floor(Math.random() * Math.max(1, Math.floor(max / 10))));

// Small drawings of the two boards for the board choice.
// A tiny picture of a card grid's shape (teacher, 2026-11-06).
function GridPreview({ cols, rows }: { cols: number; rows: number }) {
  return (
    <span className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${cols}, 9px)`, gridAutoRows: '6px' }} aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => <span key={i} className="rounded-[1.5px] border border-border" style={{ background: STUDIO.butter }} />)}
    </span>
  );
}

function BoardArt({ kind }: { kind: Board }) {
  if (kind === 'cards') {
    return (
      // The Classic cards in small (owner, 2026-11-26: the /brand look): Butter
      // cards with the crayon sparkle on Lavender, one won card in a team pastel.
      <span className="h-full grid grid-cols-4 gap-1.5 p-3" style={{ background: STUDIO.lavender }}>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="rounded-md border-std border-border flex items-center justify-center font-display font-bold" style={{ background: i === 2 ? '#bfdff3' : STUDIO.butter }}>
            {i === 2 ? '+30' : <Doodle kind="sparkle" color={STUDIO.lemon} size={16} />}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className="h-full grid grid-cols-4 gap-1 p-3" style={{ background: STUDIO.lavender }}>
      {/* Example category names on the headers (teacher, 2026-11-06). */}
      {['Animals', 'Spelling', 'Math', 'Science'].map((c) => <span key={c} className="rounded-sm border-std border-border bg-surface font-bold text-[0.7rem] leading-tight flex items-center justify-center px-0.5">{c}</span>)}
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className="rounded-sm border-std border-border font-display font-bold text-xs flex items-center justify-center" style={{ background: STUDIO.butter }}>{(Math.floor(i / 4) + 1) * 100}</span>
      ))}
    </span>
  );
}
