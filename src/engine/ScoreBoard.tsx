import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { t } from '../i18n';
import { useSettings } from '../settings/SettingsContext';
import { TeamBadge } from './TeamBadge';
import { type TurnPlayer, type TurnState } from './turns';
import Meter from '../ui/Meter';
import TickNumber from './TickNumber';

// The round (or progress) box under every score board (teacher, 2026-11-13:
// "improve score boards universally"): a small label, the big "2/6" in the
// title font and a bar that fills as the game goes on.
export function RoundMeter({ round, label, className = '' }: { round: string; label?: string; className?: string }) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const [n, total] = round.split('/').map((x) => Number(x));
  const part = total > 0 && Number.isFinite(n) ? Math.min(1, n / total) : null;
  return (
    <div className={`score-card overflow-hidden text-center ${className}`}>
      {/* No dark title bar (teacher, 2026-11-16): the word sits small under the number. */}
      <motion.p key={round} initial={still ? false : { scale: 1.3 }} animate={{ scale: 1 }} className={`font-display font-bold tabular-nums leading-none px-4 pt-3 [@media(max-height:600px)]:pt-1.5 ${round.length <= 7 ? 'text-5xl' : 'text-xl'}`}>{round}</motion.p>
      {label && <p className="text-xs font-bold uppercase tracking-wider text-muted mt-1">{label}</p>}
      {part !== null && <div className="mx-4 mt-2 mb-3 [@media(max-height:600px)]:mt-1 [@media(max-height:600px)]:mb-1.5 flex"><Meter segments={total <= 20 ? total : 1} done={total <= 20 ? Math.min(n, total) - 1 : 0} part={total <= 20 ? 0.5 : part} label={round} /></div>}
    </div>
  );
}

// THE scoreboard shell (teacher, 2026-10-31 and 2026-11-16: "every game uses
// the same scoreboard", right beside the board, top aligned): the score card
// and its rows, Butter shading for whose turn it is (the only turn signal),
// the player's piece, the whole name and the score. Every team game uses it:
// Game Show and the rest through ScoreBoard, Four in a Row with its discs and
// no points, Bowling with its ten-frame strip under the player who is up.
// `layout`: 'auto' is one row on small screens and a column on big ones,
// 'column' and 'row' fix it.
export function ScoreRows({ players, now, piece, detail, scores = true, layout = 'auto', compact = false, className = '', children }: {
  players: TurnPlayer[];
  now: string | null;
  piece?: (p: TurnPlayer, i: number) => ReactNode;
  detail?: (p: TurnPlayer, on: boolean) => ReactNode;
  scores?: boolean;
  layout?: 'auto' | 'column' | 'row';
  compact?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const nowP = players.find((p) => p.id === now);
  // Many teams (7 to 10) in the side column: denser rows, so ten fit beside
  // the board on a short laptop (reviewer, 2026-12-05: 1190 x 540).
  // From 5 teams (reviewer, 2026-12-06: six full rows pushed Pinball past a
  // 1190 x 540 window).
  const dense = compact || players.length > 4;
  // 4 to 10 teams as a row (upright iPads, queue 242; reviewer 2026-12-06):
  // 4 to 6 in one even row, 7 to 10 in two even rows (4 and 3, 5 and 5) with
  // the shorter row centered, never a ragged wrap like 3 and 1. The XP sits
  // under the name, so one row of six stays as short as the old row and the
  // board keeps its room (Road Hop and Pinball never scroll).
  const strip = players.length > 3;
  const stripCols = players.length <= 6 ? players.length : Math.ceil(players.length / 2);
  const stackScore = strip && layout !== 'column';
  const rowList = 'flex flex-wrap justify-center gap-1.5 p-2';
  const list = layout === 'column' ? `grid grid-cols-1 ${dense ? 'gap-1 p-2' : 'gap-2 p-2.5'}` : layout === 'row' ? rowList
    : `flex flex-wrap justify-center lg:grid lg:grid-cols-1 gap-1.5 ${dense ? 'lg:gap-1 lg:p-2' : 'lg:gap-2 lg:p-3'}`;
  const liStrip = !strip || layout === 'column' ? '' : layout === 'row'
    ? '[flex-basis:calc((100%-(var(--strip-cols)-1)*0.375rem)/var(--strip-cols))]'
    : 'max-lg:[flex-basis:calc((100%-(var(--strip-cols)-1)*0.375rem)/var(--strip-cols))]';
  const size = dense ? 28 : 44;
  // One rule for every game when the scores are a row (portrait, tall and
  // small screens; reviewer, 2026-12-04): the card is only as wide as its
  // players and centered, hugging the board, never a half-empty full-width
  // panel. Each game puts the row right against its board.
  const hug = strip && layout !== 'column' ? (layout === 'row' ? 'w-full' : 'max-lg:w-full') : layout === 'row' ? 'w-fit max-w-full mx-auto' : layout === 'auto' ? 'max-lg:w-fit max-lg:max-w-full max-lg:mx-auto' : '';
  return (
    // The back of the scoreboard is the theme's color piece (owner, 2026-12-05: Classic
    // dark purple); the player rows stay Paper and Butter.
    <aside className={`score-card grid min-w-0 overflow-hidden ${hug} ${className}`} style={{ background: 'var(--score-back, var(--surface))' }} aria-label={t('share.scores')}>
      {/* No title, just the scores; every name shown whole (teacher, 2026-11-16). */}
      <ol className={`${list} list-none m-0`} style={strip ? { ['--strip-cols' as string]: stripCols } : undefined} data-strip={strip ? stripCols : undefined}>
        {players.map((p, i) => {
          const on = now === p.id;
          const extra = detail?.(p, on);
          return (
            // Scoreboard row (Brand Kit, teacher 2026-11-24): Butter shading for whose
            // turn it is is the only turn signal: no glow and no crown.
            <motion.li key={p.id} aria-current={on ? 'true' : undefined}
              className={`${layout === 'column' ? '' : layout === 'row' ? 'shrink-0' : 'shrink-0 lg:shrink'} ${liStrip} grid gap-1.5 rounded-input border-std border-border ${dense ? 'px-1 py-0.5' : 'p-1.5 lg:p-2'}`}
              style={{ background: on ? 'var(--butter)' : 'var(--paper)', boxShadow: '0 3px 0 var(--color-border)', order: layout === 'row' && on ? -1 : undefined }}>
              <span className={`flex items-center min-w-0 ${stackScore ? 'gap-1.5 lg:gap-2.5' : 'gap-2.5'}`}>
              {/* A player's picture is their game piece when they have one (teacher, 2026-11-06). */}
              <span className="shrink-0 grid place-items-center [&>*]:!w-full [&>*]:!h-full" style={{ width: size, height: size }} aria-hidden="true">
                {piece ? piece(p, i) : p.art ? <img src={p.art} alt="" className="object-contain" /> : <TeamBadge colorIndex={p.colorIndex} size={size} />}
              </span>
              {/* Whole names, never cut off or hidden (teacher, 2026-11-16). */}
              <span className="flex-1 min-w-0 grid grid-cols-[minmax(0,1fr)]">
                <span className={`font-bold leading-tight break-words ${dense ? 'text-sm' : ''}`}>{p.name}</span>
                {p.members && <span className="hidden lg:block text-xs font-semibold text-muted" title={p.members.join(', ')}>{p.members.join(', ')}</span>}
                {/* In the strip the XP sits under the name, so "Team 10" stays on one line. */}
                {scores && stackScore && <span className={`font-score text-lg leading-none tabular-nums ${layout === 'row' ? '' : 'lg:hidden'}`} aria-label={t('share.points', { count: p.score })}><TickNumber value={p.score} /></span>}
              </span>
              {scores && (
              // XP ticks up fast, never a "+30" pop-up (owner, 2026-12-04).
              <span className={`font-score ${dense ? 'text-xl' : 'text-3xl'} tabular-nums min-w-[2.75rem] text-center ${stackScore ? (layout === 'row' ? 'hidden' : 'max-lg:hidden') : ''}`} aria-label={stackScore && layout === 'row' ? undefined : t('share.points', { count: p.score })} aria-hidden={stackScore && layout === 'row' ? true : undefined}><TickNumber value={p.score} /></span>
              )}
              </span>
              {extra}
            </motion.li>
          );
        })}
        {children}
      </ol>
      {nowP && <p className="sr-only" aria-live="polite">{t('share.whoseTurn', { name: nowP.name })}</p>}
    </aside>
  );
}

// The scores beside every team game, the same in each (teacher, 2026-10-31:
// whose turn it is glows here, with no "pick a..." bar over the board). On
// small screens it is one row that scrolls sideways, so it never pushes the
// board off the screen. `round` is a line such as "Drop 2 of 6".
export default function ScoreBoard({ turns, playing, round, roundLabel }: { turns: TurnState; playing: boolean; round?: string; roundLabel?: string }) {
  const now = playing ? turns.players[turns.turn] : null;
  return (
    // On big screens the round or progress sits big and centered under the
    // scores, level with the bottom of the board (teacher, 2026-11-06).
    // Short laptop windows (1190 x 540) get tighter gaps, so ten teams and the
    // round still fit (reviewer, 2026-12-06).
    <div className="order-first lg:order-none min-w-0 lg:h-full lg:flex lg:flex-col lg:gap-3 lg:[@media(max-height:600px)]:gap-1.5">
    <ScoreRows players={turns.players} now={now?.id ?? null}>
      {/* Small screens: the round sits at the end of the one row, so the board keeps its room. */}
      {round && <li className="lg:hidden shrink-0 self-center px-2 text-xs font-bold tabular-nums whitespace-nowrap" style={{ color: 'var(--score-back-ink, inherit)' }}>{round}</li>}
    </ScoreRows>
    {round && <RoundMeter round={round} label={roundLabel} className="hidden lg:block mt-auto self-stretch" />}
    </div>
  );
}
